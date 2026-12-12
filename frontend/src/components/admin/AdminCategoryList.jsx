import { useState } from 'react'
import Icon from '../Icon.jsx'
import AdminCategoryForm from './AdminCategoryForm.jsx'
import { createCategory, deleteCategory, deleteMedia, updateCategory, uploadMedia } from '../../services/api.js'
import AdminBulkMenuUpload from './AdminBulkMenuUpload.jsx'
import AdminMenuMediaReset from './AdminMenuMediaReset.jsx'

function getItemCategoryKey(item) {
  return item.category?._id || item.category?.name || item.category
}

export default function AdminCategoryList({
  categories,
  menuItems,
  isLoading,
  error: loadError,
  onRetry,
  onSelect,
  onDataChanged,
}) {
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false)
  const [menuResetOpen, setMenuResetOpen] = useState(false)
  const [formCategory, setFormCategory] = useState(undefined)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState('')
  const itemCounts = menuItems.reduce((counts, item) => {
    const categoryKey = getItemCategoryKey(item)
    if (!categoryKey) return counts

    counts.set(categoryKey, (counts.get(categoryKey) || 0) + 1)
    return counts
  }, new Map())

  if (isLoading) {
    return (
      <section className="admin-data-state" aria-live="polite">
        <div className="admin-loading-mark" aria-hidden="true" />
        <p>Loading categories...</p>
      </section>
    )
  }

  if (loadError) {
    return (
      <section className="admin-data-state" role="alert">
        <h1>Categories unavailable</h1>
        <p>{loadError}</p>
        <button className="button button-primary" type="button" onClick={onRetry}>Try again</button>
      </section>
    )
  }

  async function saveCategory({ values, file, removeImage }) {
    setError('')
    setNotice('')
    let category = formCategory || null
    let wasCreated = false
    let uploadedMedia = null
    let categoryUpdated = false
    let cleanupWarning = ''
    const previousImageId = category?.imageMediaId || null

    try {
      if (!category) {
        const result = await createCategory(values)
        category = result.category
        wasCreated = true
      }

      const update = { ...values }
      if (file) {
        const data = new FormData()
        data.append('image', file)
        data.append('section', 'general')
        data.append('title', `${values.name} category image`)
        data.append('altText', `${values.name} category`)
        data.append('categoryId', category._id)
        data.append('usageKey', 'category-cover')
        const result = await uploadMedia(data)
        uploadedMedia = result.media
        Object.assign(update, { imageUrl: uploadedMedia.imageUrl, imagePublicId: uploadedMedia.publicId, imageMediaId: uploadedMedia._id })
      } else if (removeImage) {
        Object.assign(update, { imageUrl: '', imagePublicId: '', imageMediaId: null })
      }

      if (!wasCreated || file) {
        await updateCategory(category._id, update)
        categoryUpdated = true
      }

      const newMediaId = file ? uploadedMedia?._id : removeImage ? null : previousImageId
      if (previousImageId && previousImageId !== newMediaId) {
        try {
          await deleteMedia(previousImageId)
        } catch (cleanupError) {
          cleanupWarning = ` The previous image record needs cleanup: ${cleanupError.message}`
        }
      }

      setFormCategory(undefined)
      setNotice(`${values.name} ${wasCreated ? 'created' : 'updated'} successfully.${cleanupWarning}`)
      await onDataChanged?.()
    } catch (saveError) {
      if (uploadedMedia && !categoryUpdated) {
        try { await deleteMedia(uploadedMedia._id) } catch { /* safe cleanup is best effort */ }
      }
      if (wasCreated && !categoryUpdated && category?._id) {
        try { await deleteCategory(category._id) } catch { /* the API will preserve categories with associations */ }
      }
      throw saveError
    }
  }

  async function removeCategory(category) {
    if (!window.confirm(`Delete the ${category.name} category? Categories with menu items or media are retained.`)) return
    setIsDeleting(category._id)
    setError('')
    setNotice('')
    try {
      await deleteCategory(category._id)
      setNotice(`${category.name} was deleted.`)
      await onDataChanged?.()
    } catch (requestError) {
      setError(requestError.message || 'Unable to delete this category.')
    } finally {
      setIsDeleting('')
    }
  }

  return (
    <section>
      <div className="admin-content-heading admin-category-heading">
        <div>
          <div className="section-kicker"><span /> CATEGORIES</div>
          <h1>Menu Categories</h1>
          <p>Create, edit, activate and order categories. Select a category to manage its menu images.</p>
        </div>
        <div className="admin-category-actions">
          <button className="button button-primary" type="button" onClick={() => setFormCategory(null)}>
            <Icon name="plus" size={15} /> Add Category
          </button>
          <button className="button button-outline" type="button" onClick={() => setMenuResetOpen(true)}>
            Reset Menu Images
          </button>
          <button className="button button-primary" type="button" onClick={() => setBulkUploadOpen(true)}>
            <Icon name="plus" size={15} /> Bulk Upload ZIP
          </button>
        </div>
      </div>

      {notice && <p className="admin-media-notice" role="status">{notice}</p>}
      {error && <p className="admin-upload-error" role="alert">{error}</p>}

      <div className="admin-category-grid">
        {categories.map((category) => {
          const categoryKey = category._id || category.name
          const itemCount = itemCounts.get(categoryKey)
          const imageUrl = category.imageUrl || category.image

          return (
            <article className={`admin-category-card${category.isActive === false ? ' inactive' : ''}`} key={categoryKey}>
              <button className="admin-category-card-main" type="button" onClick={() => onSelect(category)}>
                <span className="admin-category-image">
                  {imageUrl ? <img src={imageUrl} alt="" /> : <Icon name={category.icon || 'store'} size={27} />}
                </span>
                <span className="admin-category-copy">
                  <strong>{category.name}</strong>
                  {itemCount !== undefined && <small>{itemCount} menu items · {category.isActive === false ? 'Inactive' : 'Active'}</small>}
                  {itemCount === undefined && <small>{category.isActive === false ? 'Inactive' : 'Active'}</small>}
                </span>
                <Icon name="arrow" size={15} />
              </button>
              <div className="admin-category-card-actions">
                <button type="button" onClick={() => setFormCategory(category)}>Edit</button>
                <button type="button" onClick={() => removeCategory(category)} disabled={Boolean(isDeleting)}>{isDeleting === category._id ? 'Deleting…' : 'Delete'}</button>
              </div>
            </article>
          )
        })}
      </div>

      {categories.length === 0 && <div className="admin-media-empty"><h2>No categories found</h2><p>Add the first menu category to begin.</p></div>}

      {bulkUploadOpen && <AdminBulkMenuUpload
        categories={categories}
        menuItems={menuItems}
        onClose={() => setBulkUploadOpen(false)}
      />}
      {menuResetOpen && <AdminMenuMediaReset
        categories={categories}
        menuItems={menuItems}
        onClose={() => setMenuResetOpen(false)}
      />}
      {formCategory !== undefined && <AdminCategoryForm category={formCategory} nextOrder={categories.reduce((max, item) => Math.max(max, item.displayOrder || 0), 0) + 1} onClose={() => setFormCategory(undefined)} onSave={saveCategory} />}
    </section>
  )
}
