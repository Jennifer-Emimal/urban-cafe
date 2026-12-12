import { useEffect, useRef, useState } from 'react'
import { fetchBranding, removeWebsiteLogo, saveWebsiteLogo, saveWebsiteSettings } from '../../services/api.js'

export default function AdminBranding() {
  const [logo, setLogo] = useState(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const previewUrl = useRef('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [siteSettings, setSiteSettings] = useState({ whatsappPhoneNumber: '', contactPhone: '', address: '', contactEmail: '' })
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [settingsError, setSettingsError] = useState('')
  const [settingsNotice, setSettingsNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchBranding().then((result) => {
      if (!cancelled) {
        setLogo(result.logo)
        setSiteSettings({ whatsappPhoneNumber: '', contactPhone: '', address: '', contactEmail: '', ...result.settings })
      }
    })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || 'Unable to load website branding.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  useEffect(() => () => {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
  }, [])

  function selectFile(selectedFile) {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    previewUrl.current = selectedFile ? URL.createObjectURL(selectedFile) : ''
    setPreview(previewUrl.current)
    setFile(selectedFile)
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!file || saving) return
    setSaving(true); setError(''); setNotice('')
    try {
      const result = await saveWebsiteLogo(file)
      setLogo(result.logo); selectFile(null); setNotice(result.message || 'Website logo saved successfully.')
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the website logo.')
    } finally { setSaving(false) }
  }

  async function handleRemove() {
    if (!logo || saving || !window.confirm('Remove the active website logo? The site will return to its built-in logo.')) return
    setSaving(true); setError(''); setNotice('')
    try {
      const result = await removeWebsiteLogo()
      setLogo(null); selectFile(null); setNotice(result.message || 'Website logo removed.')
    } catch (requestError) {
      setError(requestError.message || 'Unable to remove the website logo.')
    } finally { setSaving(false) }
  }

  async function handleSaveSettings(event) {
    event.preventDefault()
    if (settingsSaving) return
    setSettingsSaving(true)
    setSettingsError('')
    setSettingsNotice('')
    try {
      const result = await saveWebsiteSettings({
        whatsappPhoneNumber: siteSettings.whatsappPhoneNumber,
        contactPhone: siteSettings.contactPhone,
        address: siteSettings.address,
      })
      setSiteSettings((current) => ({ ...current, ...result.settings }))
      setSettingsNotice(result.message || 'Website contact settings saved.')
    } catch (requestError) {
      setSettingsError(requestError.message || 'Unable to save website contact settings.')
    } finally {
      setSettingsSaving(false)
    }
  }

  return (
    <section className="admin-branding">
      <div className="admin-breadcrumb"><strong>Website Branding</strong></div>
      <div className="admin-content-heading"><div><div className="section-kicker"><span /> BRAND IDENTITY</div><h1>Website Branding</h1><p>Manage the logo shown in the website navbar and footer.</p></div></div>
      {error && <p className="admin-branding-message is-error" role="alert">{error}</p>}
      {notice && <p className="admin-branding-message" role="status">{notice}</p>}
      {loading ? <div className="admin-data-state"><p>Loading website branding…</p></div> : (
        <div className="admin-branding-card">
          <div className="admin-branding-preview" aria-label={file ? 'Logo preview before saving' : 'Current logo preview'}>
            {(preview || logo?.imageUrl) ? <img src={preview || logo.imageUrl} alt="Website logo preview" /> : <span>No logo configured. The built-in Urban Cafe logo is active.</span>}
          </div>
          <div className="admin-branding-details">
            <div><span>ACTIVE LOGO</span><h2>{logo ? 'Website logo is configured' : 'Built-in logo'}</h2><p>{file ? `Previewing ${file.name}. Save to publish this logo.` : logo ? 'This logo appears in the navbar and footer across the website.' : 'Upload a logo to replace the built-in navbar and footer logo.'}</p></div>
            <form onSubmit={handleSave}>
              <label className="admin-branding-file"><span>{logo ? 'Replace Logo' : 'Upload Logo'}</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => selectFile(event.target.files?.[0] || null)} disabled={saving} /><small>{file ? file.name : 'PNG, JPEG, WebP, or GIF · maximum 5 MB'}</small></label>
              <div className="admin-branding-actions"><button className="button button-primary" type="submit" disabled={!file || saving}>{saving ? 'Saving…' : 'Save Logo'}</button>{file && <button className="button button-outline" type="button" onClick={() => selectFile(null)} disabled={saving}>Cancel preview</button>}{logo && <button className="button button-outline" type="button" onClick={handleRemove} disabled={saving}>Remove Logo</button>}</div>
            </form>
          </div>
        </div>
      )}
      <div className="admin-content-heading admin-site-settings-heading"><div><div className="section-kicker"><span /> CONTACT DETAILS</div><h2>Website Contact Settings</h2><p>These public details are shared by the Contact section and WhatsApp button.</p></div></div>
      {settingsError && <p className="admin-branding-message is-error" role="alert">{settingsError}</p>}
      {settingsNotice && <p className="admin-branding-message" role="status">{settingsNotice}</p>}
      <form className="admin-site-settings-card" onSubmit={handleSaveSettings}>
        <label><span>WhatsApp number <small>(international format with + and country code)</small></span><input type="tel" value={siteSettings.whatsappPhoneNumber} onChange={(event) => setSiteSettings((current) => ({ ...current, whatsappPhoneNumber: event.target.value }))} placeholder="Example: +919876543210" disabled={settingsSaving || loading} /><small>Leave blank to hide the public WhatsApp chat button.</small></label>
        <label><span>Contact phone</span><input type="tel" value={siteSettings.contactPhone} onChange={(event) => setSiteSettings((current) => ({ ...current, contactPhone: event.target.value }))} disabled={settingsSaving || loading} /></label>
        <label><span>Contact address</span><textarea rows="3" value={siteSettings.address} onChange={(event) => setSiteSettings((current) => ({ ...current, address: event.target.value }))} disabled={settingsSaving || loading} /></label>
        <label><span>Contact email</span><input type="email" value={siteSettings.contactEmail} readOnly /><small>Set using CONTACT_RECEIVER_EMAIL in the backend environment. SMTP credentials remain backend-only.</small></label>
        <div className="admin-branding-actions"><button className="button button-primary" type="submit" disabled={settingsSaving || loading}>{settingsSaving ? 'Saving…' : 'Save Contact Settings'}</button></div>
      </form>
    </section>
  )
}
