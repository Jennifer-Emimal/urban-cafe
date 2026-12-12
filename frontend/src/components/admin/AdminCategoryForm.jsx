import { useEffect, useRef, useState } from 'react'
import Icon from '../Icon.jsx'

const ICON_OPTIONS = ['pizza', 'burger', 'wrap', 'sandwich', 'waffle', 'shake', 'coffee', 'fries', 'store', 'chef', 'leaf', 'badge']

export default function AdminCategoryForm({ category, nextOrder, onClose, onSave }) {
  const [name, setName] = useState(category?.name || '')
  const [description, setDescription] = useState(category?.description || '')
  const [icon, setIcon] = useState(category?.icon || 'store')
  const [displayOrder, setDisplayOrder] = useState(category?.displayOrder || nextOrder)
  const [isActive, setIsActive] = useState(category?.isActive !== false)
  const [file, setFile] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')
  const previewUrlRef = useRef('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
  }, [])

  function chooseImage(nextFile) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = nextFile ? URL.createObjectURL(nextFile) : ''
    setPreviewUrl(previewUrlRef.current)
    setFile(nextFile)
    setRemoveImage(false)
  }

  async function submit(event) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Enter a category name.')
      return
    }
    if (!Number.isInteger(Number(displayOrder)) || Number(displayOrder) < 1) {
      setError('Display order must be a positive whole number.')
      return
    }
    if (file && (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024)) {
      setError('Choose an image smaller than 5 MB.')
      return
    }

    setError('')
    setIsSaving(true)
    try {
      await onSave({
        values: { name: name.trim(), description: description.trim(), icon, displayOrder: Number(displayOrder), isActive },
        file,
        removeImage,
      })
    } catch (saveError) {
      setError(saveError.message || 'Unable to save this category.')
      setIsSaving(false)
    }
  }

  return (
    <div className="admin-category-form-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSaving) onClose() }}>
      <section className="admin-category-form" role="dialog" aria-modal="true" aria-labelledby="admin-category-form-title">
        <header>
          <div><span>CATEGORY MANAGEMENT</span><h2 id="admin-category-form-title">{category ? 'Edit category' : 'Add category'}</h2></div>
          <button type="button" aria-label="Close category form" onClick={onClose} disabled={isSaving}><Icon name="close" size={18} /></button>
        </header>
        <form onSubmit={submit}>
          <label>Category name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required disabled={isSaving} /></label>
          <label>Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} rows={3} disabled={isSaving} /></label>
          <div className="admin-category-form-fields">
            <label>Icon<select value={icon} onChange={(event) => setIcon(event.target.value)} disabled={isSaving}>{ICON_OPTIONS.map((option) => <option value={option} key={option}>{option}</option>)}</select></label>
            <label>Display order<input type="number" min="1" step="1" value={displayOrder} onChange={(event) => setDisplayOrder(event.target.value)} disabled={isSaving} /></label>
          </div>
          <label className="admin-category-active"><input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} disabled={isSaving} /> Active on the public website</label>
          <label className="admin-category-image-upload">Category image (optional)
            <input type="file" accept="image/*" onChange={(event) => chooseImage(event.target.files?.[0] || null)} disabled={isSaving} />
            <small>{file ? `${file.name} · max 5 MB` : 'Choose an image, up to 5 MB'}</small>
          </label>
          {(previewUrl || (!removeImage && category?.imageUrl)) && <div className="admin-category-image-preview"><img src={previewUrl || category.imageUrl} alt="Category image preview" /></div>}
          {category?.imageUrl && !file && <label className="admin-category-active"><input type="checkbox" checked={removeImage} onChange={(event) => setRemoveImage(event.target.checked)} disabled={isSaving} /> Remove current image</label>}
          {error && <p className="admin-upload-error" role="alert">{error}</p>}
          <footer>
            <button className="button button-outline" type="button" onClick={onClose} disabled={isSaving}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : category ? 'Save changes' : 'Create category'}</button>
          </footer>
        </form>
      </section>
    </div>
  )
}
