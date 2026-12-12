import { useEffect, useState } from 'react'
import Icon from '../Icon.jsx'
import { updateMedia } from '../../services/api.js'

export default function AdminMediaEditDialog({ item, allowReplace, onClose, onSaved }) {
  const [title, setTitle] = useState(item.title || '')
  const [altText, setAltText] = useState(item.altText || '')
  const [usageKey, setUsageKey] = useState(item.usageKey || '')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape' && !busy) onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [busy, onClose])

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const data = new FormData()
    data.append('title', title.trim())
    data.append('altText', altText.trim())
    data.append('usageKey', usageKey.trim())
    if (file) data.append('image', file)
    try {
      await updateMedia(item._id, data)
      onSaved()
    } catch (requestError) {
      setError(requestError.message || 'Unable to save image changes.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-upload-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose() }}>
      <section className="admin-upload-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-edit-title">
        <div className="admin-upload-dialog-heading">
          <div><span>Centralized Media</span><h2 id="admin-edit-title">{allowReplace ? 'Replace image' : 'Edit image details'}</h2></div>
          <button type="button" aria-label="Close dialog" onClick={onClose} disabled={busy}><Icon name="close" size={17} /></button>
        </div>
        <form className="admin-upload-form" onSubmit={submit}>
          {allowReplace && <label className="admin-upload-file"><span>New image file <small>(optional)</small></span><input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} disabled={busy} /><small>{file?.name || 'Choose a replacement image (maximum 5 MB)'}</small></label>}
          <label><span>Image title</span><input value={title} onChange={(event) => setTitle(event.target.value)} disabled={busy} required /></label>
          <label><span>Alt text</span><input value={altText} onChange={(event) => setAltText(event.target.value)} disabled={busy} /></label>
          <label><span>Usage key</span><input value={usageKey} onChange={(event) => setUsageKey(event.target.value)} disabled={busy} /></label>
          {error && <p className="admin-upload-error" role="alert">{error}</p>}
          <div className="admin-upload-actions"><button className="button button-outline" type="button" onClick={onClose} disabled={busy}>Cancel</button><button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button></div>
        </form>
      </section>
    </div>
  )
}
