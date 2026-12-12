import { useCallback, useMemo, useState, useEffect } from 'react'
import Icon from '../Icon.jsx'
import { uploadMedia } from '../../services/api.js'

function getCategoryId(item) {
  return item.category?._id || item.category
}

function getDefaultTitle(file, altText, section) {
  if (altText.trim()) return altText.trim()
  const baseName = file?.name?.replace(/\.[^/.]+$/, '').trim()
  if (baseName) return baseName
  return `${section} image`
}

export default function AdminMediaUploadDialog({
  isOpen,
  onClose,
  onUploaded,
  section,
  category,
  menuItems = [],
}) {
  const [file, setFile] = useState(null)
  const [menuItemId, setMenuItemId] = useState('')
  const [title, setTitle] = useState('')
  const [altText, setAltText] = useState('')
  const [usageKey, setUsageKey] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const categoryMenuItems = useMemo(() => {
    if (!category) return []
    return menuItems.filter((item) => getCategoryId(item) === category._id)
  }, [category, menuItems])

  const selectedMenuItem = useMemo(
    () => categoryMenuItems.find((item) => item._id === menuItemId) || null,
    [categoryMenuItems, menuItemId],
  )

  const resetForm = useCallback(() => {
    setFile(null)
    setMenuItemId('')
    setTitle('')
    setAltText('')
    setUsageKey('')
    setError('')
    setSuccess(false)
  }, [])

  const handleClose = useCallback(() => {
    if (isSubmitting) return
    resetForm()
    onClose()
  }, [isSubmitting, onClose, resetForm])

  useEffect(() => {
    if (!isOpen) return undefined

    function handleEscape(event) {
      if (event.key === 'Escape' && !isSubmitting) handleClose()
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, isSubmitting, handleClose])

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    if (!file) {
      setError('Please select an image file.')
      return
    }

    if (section === 'menu' && !selectedMenuItem) {
      setError('Please select a menu item.')
      return
    }

    const resolvedTitle = section === 'menu'
      ? selectedMenuItem.name.trim()
      : title.trim() || getDefaultTitle(file, altText, section)

    setError('')
    setSuccess(false)
    setIsSubmitting(true)

    const formData = new FormData()
    formData.append('image', file)
    formData.append('section', section)
    formData.append('title', resolvedTitle)
    formData.append('altText', altText.trim())

    if (section === 'menu') {
      formData.append('categoryId', category._id)
      formData.append('menuItemId', selectedMenuItem._id)
    }

    if (usageKey.trim()) formData.append('usageKey', usageKey.trim())

    try {
      await uploadMedia(formData)
      setSuccess(true)
      onUploaded()
    } catch (requestError) {
      setError(requestError.status === 401
        ? 'Your admin session has expired. Please sign in again.'
        : requestError.message || 'Unable to upload the image. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="admin-upload-dialog-backdrop" role="presentation" onMouseDown={handleClose}>
      <section
        className="admin-upload-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-upload-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-upload-dialog-heading">
          <div>
            <span>Centralized Media Upload</span>
            <h2 id="admin-upload-title">
              {section === 'menu' ? `Add ${category?.name || 'category'} image` : `Add ${section} image`}
            </h2>
          </div>
          <button type="button" aria-label="Close upload dialog" onClick={handleClose} disabled={isSubmitting}>
            <Icon name="close" size={17} />
          </button>
        </div>

        {success ? (
          <div className="admin-upload-success" role="status">
            <div className="admin-card-icon"><Icon name="check" size={23} /></div>
            <h3>Image uploaded successfully</h3>
            <p>The media list has been refreshed.</p>
            <button className="button button-primary" type="button" onClick={handleClose}>Done</button>
          </div>
        ) : (
          <form className="admin-upload-form" onSubmit={handleSubmit}>
            <label className="admin-upload-file">
              <span>Image file</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                disabled={isSubmitting}
              />
              <small>{file ? file.name : 'Choose an image (maximum 5 MB)'}</small>
            </label>

            {section === 'menu' ? (
              <>
                <label>
                  <span>Category</span>
                  <input value={category?.name || ''} readOnly />
                </label>

                <label>
                  <span>Menu item</span>
                  <select
                    value={menuItemId}
                    onChange={(event) => setMenuItemId(event.target.value)}
                    disabled={isSubmitting}
                  >
                    <option value="">Select a menu item</option>
                    {categoryMenuItems.map((item) => (
                      <option value={item._id} key={item._id}>{item.name}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <label>
                <span>Image title <small>(optional)</small></span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  disabled={isSubmitting}
                  placeholder="e.g. Cozy cafe interior"
                />
              </label>
            )}

            <label>
              <span>Alt text <small>(optional)</small></span>
              <input
                value={altText}
                onChange={(event) => setAltText(event.target.value)}
                disabled={isSubmitting}
                placeholder="Describe the image for accessibility"
              />
            </label>

            <label>
              <span>Usage key <small>(optional)</small></span>
              <input
                value={usageKey}
                onChange={(event) => setUsageKey(event.target.value)}
                disabled={isSubmitting}
                placeholder="e.g. homepage.hero"
              />
            </label>

            {error && <p className="admin-upload-error" role="alert">{error}</p>}

            <div className="admin-upload-actions">
              <button className="button button-outline" type="button" onClick={handleClose} disabled={isSubmitting}>
                Cancel
              </button>
              <button className="button button-primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Uploading...' : 'Save Image'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
