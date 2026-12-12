import { useEffect, useState } from 'react'
import Icon from '../Icon.jsx'
import { deleteMedia, fetchBranding, fetchCategories, fetchMenuItems, fetchWebsiteMedia } from '../../services/api.js'

function getId(value) {
  return String(value?._id || value?.id || value || '')
}

async function buildPreview(categories, menuItems) {
  const [allMedia, branding] = await Promise.all([fetchWebsiteMedia(), fetchBranding()])
  const menuMedia = allMedia.filter((media) => media.section === 'menu')
  const logo = branding.logo
  const records = menuMedia.map((media) => {
    const referencedByMedia = allMedia.some((other) => (
      String(other._id) !== String(media._id) && other.publicId === media.publicId
    ))
    const referencedByMenuItem = menuItems.some((item) => (
      (media.publicId && item.imagePublicId === media.publicId)
      || (media.imageUrl && item.imageUrl === media.imageUrl)
    ))
    const referencedByBranding = Boolean(logo && (
      (media.publicId && logo.publicId === media.publicId)
      || (media.imageUrl && logo.imageUrl === media.imageUrl)
      || getId(logo.mediaId) === String(media._id)
    ))
    return {
      ...media,
      canDeleteAsset: Boolean(media.publicId) && !referencedByMedia && !referencedByMenuItem && !referencedByBranding,
    }
  })

  const categoryCounts = categories.map((category) => ({
    name: category.name,
    items: menuItems.filter((item) => getId(item.category) === String(category._id)).length,
    records: records.filter((media) => getId(media.categoryId) === String(category._id)).length,
  }))

  return {
    records,
    categoryCounts,
    assetDeleteCount: records.filter((media) => media.canDeleteAsset).length,
    assetRetainCount: records.filter((media) => !media.canDeleteAsset).length,
    nonMenuIds: new Set(allMedia.filter((media) => media.section !== 'menu').map((media) => String(media._id))),
    categoryIds: categories.map((category) => String(category._id)).sort(),
    menuItemIds: menuItems.map((item) => String(item._id)).sort(),
  }
}

export default function AdminMenuMediaReset({ categories, menuItems, onClose }) {
  const [preview, setPreview] = useState(null)
  const [report, setReport] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function loadPreview() {
      try {
        const result = await buildPreview(categories, menuItems)
        if (!cancelled) setPreview(result)
      } catch (loadError) {
        if (!cancelled) setError(loadError.message || 'Unable to inspect menu media.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    loadPreview()
    return () => { cancelled = true }
  }, [categories, menuItems])

  async function deleteAllMenuMedia() {
    if (!preview || isDeleting || preview.records.length === 0) return
    setError('')
    setIsLoading(true)
    let freshPreview
    try {
      freshPreview = await buildPreview(categories, menuItems)
    } catch (loadError) {
      setError(loadError.message || 'Unable to recheck menu media. Nothing was deleted.')
      setIsLoading(false)
      return
    }
    setIsLoading(false)

    const candidateIds = (value) => value.records.map((record) => String(record._id)).sort().join('|')
    if (candidateIds(freshPreview) !== candidateIds(preview)) {
      setPreview(freshPreview)
      setError('Menu media changed since the preview. Review the updated totals before confirming.')
      return
    }

    const confirmed = window.confirm(
      `Permanently delete ${freshPreview.records.length} menu media records and their unreferenced Cloudinary assets? ${freshPreview.assetDeleteCount} assets are eligible for deletion; ${freshPreview.assetRetainCount} are referenced and will be retained. All non-menu media, categories, menu items and the website logo will be preserved.`,
    )
    if (!confirmed) return

    setIsDeleting(true)
    setProgress({ done: 0, total: freshPreview.records.length })
    const results = new Map()
    let done = 0
    for (const media of freshPreview.records) {
      try {
        const result = await deleteMedia(media._id, { bulk: true })
        results.set(String(media._id), { ok: true, cloudinary: result.cloudinaryCleanup || 'unknown' })
      } catch (deleteError) {
        results.set(String(media._id), { ok: false, error: deleteError.message || 'Delete failed' })
      }
      done += 1
      setProgress({ done, total: freshPreview.records.length })
    }

    try {
      const [remainingMedia, categoryResponse, menuItemResponse] = await Promise.all([
        fetchWebsiteMedia(),
        fetchCategories(),
        fetchMenuItems({ includeUnavailable: true }),
      ])
      const remainingIds = new Set(remainingMedia.map((media) => String(media._id)))
      const remainingMenu = remainingMedia.filter((media) => media.section === 'menu')
      const nonMenuPreserved = [...freshPreview.nonMenuIds].every((id) => remainingIds.has(id))
        && remainingMedia.filter((media) => media.section !== 'menu').length === freshPreview.nonMenuIds.size
      const categoriesPreserved = categoryResponse.categories.length === freshPreview.categoryIds.length
        && categoryResponse.categories.map((category) => String(category._id)).sort().join('|') === freshPreview.categoryIds.join('|')
      const currentMenuItems = menuItemResponse.menuItems || []
      const menuItemsPreserved = currentMenuItems.length === freshPreview.menuItemIds.length
        && currentMenuItems.map((item) => String(item._id)).sort().join('|') === freshPreview.menuItemIds.join('|')
      let cloudinaryDeleted = 0
      let cloudinaryRetained = 0
      let cloudinaryAlreadyMissing = 0
      let cloudinaryFailed = 0
      for (const outcome of results.values()) {
        if (!outcome.ok || outcome.cloudinary === 'failed' || outcome.cloudinary === 'unknown') cloudinaryFailed += 1
        else if (outcome.cloudinary === 'deleted') cloudinaryDeleted += 1
        else if (outcome.cloudinary === 'already_missing') cloudinaryAlreadyMissing += 1
        else if (outcome.cloudinary === 'referenced' || outcome.cloudinary === 'not_applicable') cloudinaryRetained += 1
      }
      const failures = [...results.entries()]
        .filter(([, outcome]) => !outcome.ok)
        .map(([id, outcome]) => `${id}: ${outcome.error}`)

      setReport({
        found: freshPreview.records.length,
        removed: freshPreview.records.filter((media) => !remainingIds.has(String(media._id))).length,
        remaining: remainingMenu.length,
        cloudinaryDeleted,
        cloudinaryRetained,
        cloudinaryAlreadyMissing,
        cloudinaryFailed,
        nonMenuPreserved,
        categoriesPreserved,
        menuItemsPreserved,
        failures,
      })
      setPreview({ ...freshPreview, records: remainingMenu })
      window.dispatchEvent(new Event('urban-cafe:media-updated'))
    } catch (verifyError) {
      setError(`Deletion requests finished, but final verification failed: ${verifyError.message || 'unable to refresh data'}`)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="admin-bulk-backdrop" role="presentation">
      <section className="admin-bulk-dialog admin-menu-reset-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-menu-reset-title">
        <header className="admin-bulk-heading">
          <div><span>MENU MEDIA LIBRARY</span><h2 id="admin-menu-reset-title">Reset Menu Images</h2><p>Inspect all menu media before removing it. Deletion uses the existing admin API and Cloudinary reference checks.</p></div>
          <button type="button" aria-label="Close reset preview" onClick={onClose} disabled={isDeleting}><Icon name="close" size={18} /></button>
        </header>
        {isLoading && <p className="admin-bulk-progress" role="status">Inspecting menu records and asset references…</p>}
        {isDeleting && <p className="admin-bulk-progress" role="status">Deleting menu media {progress.done} of {progress.total}</p>}
        {error && <p className="admin-upload-error" role="alert">{error}</p>}
        {preview && (
          <>
            <div className="admin-bulk-replacement-review">
              <h3>Deletion preview</h3>
              <div className="admin-bulk-replacement-totals">
                <span><strong>{preview.records.length}</strong> menu media records found</span>
                <span><strong>{preview.assetDeleteCount}</strong> Cloudinary assets eligible for deletion</span>
                <span><strong>{preview.assetRetainCount}</strong> assets retained because referenced</span>
                <span><strong>{preview.records.filter((record) => !record.publicId).length}</strong> records without Cloudinary IDs</span>
              </div>
              <div className="admin-bulk-category-report">
                {preview.categoryCounts.map((category) => <p key={category.name}><strong>{category.name}</strong><span>{category.records} media · {category.items} menu items</span></p>)}
              </div>
              <p className="admin-bulk-review-note">Website branding, homepage, gallery, Our Story, franchise and other non-menu media are excluded. Category and menu item records and data remain unchanged.</p>
            </div>
            {report && (
              <section className="admin-bulk-report" aria-label="Menu reset report" role="status">
                <h3>Deletion report</h3>
                <p>MongoDB menu records found: {report.found}; removed: {report.removed}; remaining: {report.remaining}.</p>
                <p>Cloudinary assets deleted: {report.cloudinaryDeleted}; retained: {report.cloudinaryRetained}; already missing: {report.cloudinaryAlreadyMissing}; failures: {report.cloudinaryFailed}.</p>
                <p>Non-menu media preserved: {report.nonMenuPreserved ? 'Yes' : 'No'}.</p>
                <p>Categories preserved: {report.categoriesPreserved ? 'Yes' : 'No'}; menu items preserved: {report.menuItemsPreserved ? 'Yes' : 'No'}.</p>
                {report.failures.map((failure) => <p className="admin-bulk-error" key={failure}>{failure}</p>)}
              </section>
            )}
          </>
        )}
        <footer className="admin-bulk-actions">
          <button className="button button-outline" type="button" onClick={onClose} disabled={isDeleting}>Close</button>
          <button className="button button-primary" type="button" onClick={deleteAllMenuMedia} disabled={isLoading || isDeleting || !preview?.records.length}>{report ? 'Retry Remaining Menu Images' : 'Review and Delete All Menu Images'}</button>
        </footer>
      </section>
    </div>
  )
}
