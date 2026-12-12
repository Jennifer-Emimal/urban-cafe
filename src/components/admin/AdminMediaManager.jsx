import { useMemo, useState } from 'react'
import Icon from '../Icon.jsx'
import AdminMediaUploadDialog from './AdminMediaUploadDialog.jsx'
import AdminMediaEditDialog from './AdminMediaEditDialog.jsx'
import { deleteMedia } from '../../services/api.js'

function getMediaDisplayTitle(item) {
  return item.menuItemId?.name || item.title || 'Untitled image'
}

export default function AdminMediaManager({
  media,
  contextLabel,
  emptyMessage,
  isLoading,
  error,
  onRetry,
  onUploaded,
  section,
  category,
  menuItems,
}) {
  const [search, setSearch] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [operationError, setOperationError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState('')

  const visibleMedia = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return media.filter((item) => {
      const displayTitle = getMediaDisplayTitle(item)
      const searchable = `${displayTitle} ${item.altText || ''} ${item.usageKey || ''}`.toLowerCase()
      return !normalizedSearch || searchable.includes(normalizedSearch)
    })
  }, [media, search])

  async function removeItem(item) {
    if (!window.confirm(`Delete ${getMediaDisplayTitle(item)}? This removes the media record and deletes its Cloudinary asset only if nothing else uses it.`)) return
    setBusyId(item._id)
    setOperationError('')
    setNotice('')
    try {
      await deleteMedia(item._id)
      setNotice('Image deleted successfully.')
      onUploaded()
    } catch (requestError) {
      setOperationError(requestError.message || 'Unable to delete the image.')
    } finally {
      setBusyId('')
    }
  }

  if (isLoading) {
    return (
      <section className="admin-data-state" aria-live="polite">
        <div className="admin-loading-mark" aria-hidden="true" />
        <p>Loading images...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section className="admin-data-state" role="alert">
        <h1>Images unavailable</h1>
        <p>{error}</p>
        <button className="button button-primary" type="button" onClick={onRetry}>Try again</button>
      </section>
    )
  }

  return (
    <section className="admin-media-manager">
      <div className="admin-media-toolbar">
        <label className="admin-media-search">
          <span>Search images</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, alt text or usage key"
          />
        </label>

        <button className="button button-primary admin-media-upload" type="button" onClick={() => setUploadOpen(true)}>
          <Icon name="plus" size={15} />
          Add Image
        </button>
      </div>

      {operationError && <p className="admin-upload-error" role="alert">{operationError}</p>}
      {notice && <p className="admin-media-notice" role="status">{notice}</p>}

      {visibleMedia.length === 0 ? (
        <div className="admin-media-empty">
          <div className="admin-card-icon"><Icon name="document" size={23} /></div>
          <h2>{media.length === 0 ? emptyMessage : 'No matching images'}</h2>
          <p>
            {media.length === 0
              ? 'Add an image to begin managing media in this section.'
              : 'Try changing your search.'}
          </p>
        </div>
      ) : (
        <div className="admin-media-grid">
          {visibleMedia.map((item) => {
            const displayTitle = getMediaDisplayTitle(item)

            return (
              <article className="admin-media-card" key={item._id}>
                <div className="admin-media-preview">
                  <img src={item.imageUrl} alt={item.altText || displayTitle} />
                </div>
                <div className="admin-media-card-copy">
                  <h2>{displayTitle}</h2>
                  <p>{item.altText || 'No alt text provided'}</p>
                  <dl>
                    <div><dt>Location</dt><dd>{contextLabel}</dd></div>
                    {item.menuItemId?.name && <div><dt>Menu item</dt><dd>{item.menuItemId.name}</dd></div>}
                    {item.usageKey && <div><dt>Usage key</dt><dd>{item.usageKey}</dd></div>}
                  </dl>
                  <div className="admin-media-actions">
                    <button type="button" disabled={Boolean(busyId)} onClick={() => { setEditing({ item, replace: true }); setOperationError(''); setNotice('') }}>Replace</button>
                    <button type="button" disabled={Boolean(busyId)} onClick={() => { setEditing({ item, replace: false }); setOperationError(''); setNotice('') }}>Edit</button>
                    <button type="button" disabled={Boolean(busyId)} onClick={() => removeItem(item)}>{busyId === item._id ? 'Deleting...' : 'Delete'}</button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <AdminMediaUploadDialog
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={onUploaded}
        section={section}
        category={category}
        menuItems={menuItems}
      />
      {editing && <AdminMediaEditDialog
        key={`${editing.item._id}-${editing.replace}`}
        item={editing.item}
        allowReplace={editing.replace}
        onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); setNotice(editing.replace ? 'Image changes saved successfully.' : 'Image details updated successfully.'); onUploaded() }}
      />}
    </section>
  )
}
