import { useState } from 'react'
import Icon from '../Icon.jsx'
import AdminBulkMenuUpload from './AdminBulkMenuUpload.jsx'
import AdminMenuMediaReset from './AdminMenuMediaReset.jsx'

function getItemCategoryKey(item) {
  return item.category?._id || item.category?.name || item.category
}

export default function AdminCategoryList({
  categories,
  menuItems,
  isLoading,
  error,
  onRetry,
  onSelect,
}) {
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false)
  const [menuResetOpen, setMenuResetOpen] = useState(false)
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

  if (error) {
    return (
      <section className="admin-data-state" role="alert">
        <h1>Categories unavailable</h1>
        <p>{error}</p>
        <button className="button button-primary" type="button" onClick={onRetry}>Try again</button>
      </section>
    )
  }

  if (categories.length === 0) {
    return (
      <section className="admin-data-state">
        <h1>No categories found</h1>
        <p>There are no active category records available yet.</p>
      </section>
    )
  }

  return (
    <section>
      <div className="admin-content-heading admin-category-heading">
        <div>
          <div className="section-kicker"><span /> CATEGORIES</div>
          <h1>Menu Categories</h1>
          <p>Select a category to manage its website images.</p>
        </div>
        <div className="admin-category-actions">
          <button className="button button-outline" type="button" onClick={() => setMenuResetOpen(true)}>
            Reset Menu Images
          </button>
          <button className="button button-primary" type="button" onClick={() => setBulkUploadOpen(true)}>
            <Icon name="plus" size={15} /> Bulk Upload ZIP
          </button>
        </div>
      </div>

      <div className="admin-category-grid">
        {categories.map((category) => {
          const categoryKey = category._id || category.name
          const itemCount = itemCounts.get(categoryKey)
          const imageUrl = category.imageUrl || category.image

          return (
            <button
              className="admin-category-card"
              type="button"
              key={categoryKey}
              onClick={() => onSelect(category)}
            >
              <span className="admin-category-image">
                {imageUrl
                  ? <img src={imageUrl} alt="" />
                  : <Icon name="store" size={27} />}
              </span>
              <span className="admin-category-copy">
                <strong>{category.name}</strong>
                {itemCount !== undefined && <small>{itemCount} menu items</small>}
              </span>
              <Icon name="arrow" size={15} />
            </button>
          )
        })}
      </div>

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
    </section>
  )
}
