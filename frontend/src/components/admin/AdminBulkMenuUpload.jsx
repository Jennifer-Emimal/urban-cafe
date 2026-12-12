import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '../Icon.jsx'
import { deleteMedia, fetchMenuMedia, fetchWebsiteMedia, uploadMedia } from '../../services/api.js'
import { parseMenuZip } from './menuZipParser.js'

const CATEGORY_ALIASES = {
  pizzas: 'pizza', burger: 'burgers', wraps: 'wrap', starters: 'starter',
  sandwiches: 'sandwich', grilledsandwich: 'sandwich', grilledsandwiches: 'sandwich',
  freshjuices: 'freshjuice', juices: 'freshjuice', crushjuices: 'crushjuice',
  milkshake: 'milkshakes', thickshake: 'thickshakes', classicshake: 'classicshakes',
  mocktail: 'mocktails', lassis: 'lassi', sodas: 'soda', coffees: 'coffee', soups: 'soup',
  waffles: 'waffle', nacho: 'nachos', fruitsalads: 'fruitsalad',
}

function normalizeName(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

function normalizeCompact(value) {
  return normalizeName(value).replace(/\s/g, '')
}

function canonicalCategory(value) {
  const key = normalizeCompact(value)
  return CATEGORY_ALIASES[key] || key
}

function findCategoryForFolders(folders, categories) {
  for (let index = folders.length - 1; index >= 0; index -= 1) {
    const folder = folders[index]
    const exact = categories.filter((category) => normalizeCompact(category.name) === normalizeCompact(folder))
    if (exact.length === 1) return { folderLabel: folder, categoryId: exact[0]._id, ambiguous: false }
    if (exact.length > 1) return { folderLabel: folder, categoryId: '', ambiguous: true }

    const folderKey = canonicalCategory(folder)
    const aliased = categories.filter((category) => canonicalCategory(category.name) === folderKey)
    if (aliased.length === 1) return { folderLabel: folder, categoryId: aliased[0]._id, ambiguous: false }
    if (aliased.length > 1) return { folderLabel: folder, categoryId: '', ambiguous: true }
  }

  return {
    folderLabel: folders.at(-1) || 'ZIP root',
    categoryId: '',
    ambiguous: false,
  }
}

function getItemCategoryId(item) {
  return item.category?._id || item.category?.id || item.category
}

function getFilenameKeys(fileName) {
  const stem = fileName.replace(/\.[^.]+$/, '')
  const keys = [normalizeName(stem)]
  // Dish archives commonly prefix filenames with a sequence number. Keep
  // the original key too, since a number can be part of a real dish name.
  const withoutSequence = stem.replace(/^\d{1,3}[_ -]+/, '')
  if (withoutSequence !== stem) keys.push(normalizeName(withoutSequence))
  return keys
}

function getItemMatches(entry, categories, menuItems) {
  if (!entry.categoryId) return []
  const category = categories.find((item) => item._id === entry.categoryId)
  if (!category) return []
  const filenameKeys = getFilenameKeys(entry.fileName)
  return menuItems.filter((item) => (
    String(getItemCategoryId(item)) === String(entry.categoryId)
    && filenameKeys.includes(normalizeName(item.name))
  ))
}

function getResolvedMenuItem(entry, categories, menuItems) {
  if (entry.menuItemChoice !== undefined) return entry.menuItemChoice
  const matches = getItemMatches(entry, categories, menuItems)
  return matches.length === 1 ? matches[0]._id : ''
}

function getSummary(entries, categories, menuItems) {
  return entries.reduce((summary, entry) => {
    summary.total += 1
    if (entry.status === 'success') summary.success += 1
    else if (entry.status === 'duplicate') summary.duplicates += 1
    else if (entry.status === 'failed') summary.failed += 1
    else if (entry.issue) summary.invalid += 1
    else if (!entry.categoryId || !getResolvedMenuItem(entry, categories, menuItems) || entry.status === 'unmatched') summary.unmatched += 1
    return summary
  }, { total: 0, success: 0, duplicates: 0, failed: 0, unmatched: 0, invalid: 0 })
}

export default function AdminBulkMenuUpload({ categories, menuItems, onClose, onUploaded }) {
  const [entries, setEntries] = useState([])
  const [zipName, setZipName] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [parseProgress, setParseProgress] = useState({ done: 0, total: 0 })
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 })
  const [hasReport, setHasReport] = useState(false)
  const [replaceExisting, setReplaceExisting] = useState(true)
  const [replacementReport, setReplacementReport] = useState(null)
  const [cleanupReview, setCleanupReview] = useState(null)
  const [isPreparingCleanup, setIsPreparingCleanup] = useState(false)
  const [isReplacing, setIsReplacing] = useState(false)
  const [error, setError] = useState('')
  const previewUrls = useRef(new Set())

  useEffect(() => () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url))
    previewUrls.current.clear()
  }, [])

  const groups = useMemo(() => {
    const grouped = new Map()
    entries.forEach((entry) => {
      if (!grouped.has(entry.groupKey)) grouped.set(entry.groupKey, [])
      grouped.get(entry.groupKey).push(entry)
    })
    return [...grouped.entries()].map(([key, images]) => ({
      key,
      label: images[0]?.folderLabel || 'ZIP root',
      detectedCategoryId: images[0]?.detectedCategoryId || '',
      ambiguous: Boolean(images[0]?.categoryAmbiguous),
      categoryId: images[0]?.categoryId || '',
      images,
    }))
  }, [entries])

  const summary = useMemo(() => getSummary(entries, categories, menuItems), [entries, categories, menuItems])
  const reportByCategory = useMemo(() => {
    const grouped = new Map()
    entries.forEach((entry) => {
      const category = categories.find((item) => item._id === entry.categoryId)
      const label = category?.name || `Unmatched: ${entry.folderLabel}`
      if (!grouped.has(label)) grouped.set(label, { total: 0, success: 0, duplicates: 0, unmatched: 0, failed: 0, invalid: 0 })
      const result = grouped.get(label)
      result.total += 1
      if (entry.status === 'success') result.success += 1
      else if (entry.status === 'duplicate') result.duplicates += 1
      else if (entry.status === 'failed') result.failed += 1
      else if (entry.issue) result.invalid += 1
      else if (!entry.categoryId || !getResolvedMenuItem(entry, categories, menuItems) || entry.status === 'unmatched') result.unmatched += 1
    })
    return [...grouped.entries()]
  }, [entries, categories, menuItems])

  function revokePreviews() {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url))
    previewUrls.current.clear()
  }

  async function buildCleanupPlan(sourceEntries) {
    if (sourceEntries.length !== 143 || sourceEntries.some((entry) => entry.issue || !entry.file)) {
      throw new Error('Cleanup review requires all 143 valid ZIP images.')
    }

    const [menuMedia, allMedia] = await Promise.all([fetchMenuMedia(), fetchWebsiteMedia()])
    const categoryIds = new Set(categories.map((category) => String(category._id)))
    const menuItemById = new Map(menuItems.map((item) => [String(item._id), item]))
    const verifiedRecords = []
    const verifiedIds = new Set()
    const verifiedItemIds = new Set()

    for (const entry of sourceEntries) {
      const menuItemId = String(getResolvedMenuItem(entry, categories, menuItems) || '')
      const categoryId = String(entry.categoryId || '')
      const digest = await crypto.subtle.digest('SHA-256', await entry.file.arrayBuffer())
      const fingerprint = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
      const matches = menuMedia.filter((media) => (
        media.fingerprint === fingerprint
        && String(media.categoryId?._id || media.categoryId || '') === categoryId
        && String(media.menuItemId?._id || media.menuItemId || '') === menuItemId
      ))
      const menuItem = menuItemById.get(menuItemId)
      if (matches.length !== 1 || !menuItem || String(getItemCategoryId(menuItem)) !== categoryId || !categoryIds.has(categoryId)) {
        throw new Error(`Verification failed for ${entry.fileName}; no media was removed.`)
      }
      const record = matches[0]
      if (verifiedIds.has(String(record._id)) || verifiedItemIds.has(menuItemId)) {
        throw new Error(`The verified image mapping is not unique for ${entry.fileName}; no media was removed.`)
      }
      verifiedIds.add(String(record._id))
      verifiedItemIds.add(menuItemId)
      verifiedRecords.push(record)
    }

    const candidates = menuMedia.filter((media) => {
      const categoryId = String(media.categoryId?._id || media.categoryId || '')
      const menuItemId = String(media.menuItemId?._id || media.menuItemId || '')
      const menuItem = menuItemById.get(menuItemId)
      return media.section === 'menu'
        && categoryIds.has(categoryId)
        && menuItem
        && String(getItemCategoryId(menuItem)) === categoryId
        && !verifiedIds.has(String(media._id))
    }).map((media) => {
      const menuReferenced = menuItems.some((item) => (
        item.imagePublicId === media.publicId || (media.imageUrl && item.imageUrl === media.imageUrl)
      ))
      const mediaReferenced = allMedia.some((item) => (
        String(item._id) !== String(media._id) && item.publicId === media.publicId
      ))
      return { ...media, cleanupEligible: Boolean(media.publicId) && !menuReferenced && !mediaReferenced }
    })

    const categoryCounts = categories.map((category) => {
      const items = candidates.filter((record) => String(record.categoryId?._id || record.categoryId) === String(category._id))
      return {
        name: category.name,
        records: items.length,
        cloudinaryDelete: items.filter((record) => record.cleanupEligible).length,
        cloudinaryRetain: items.filter((record) => !record.cleanupEligible).length,
      }
    })

    return {
      verifiedRecords,
      verifiedIds,
      candidates,
      categoryCounts,
      cloudinaryDelete: candidates.filter((record) => record.cleanupEligible).length,
      cloudinaryRetain: candidates.filter((record) => !record.cleanupEligible).length,
    }
  }

  async function handleZipChange(event) {
    const zip = event.target.files?.[0]
    event.target.value = ''
    if (!zip) return
    revokePreviews()
    setEntries([])
    setHasReport(false)
    setReplacementReport(null)
    setCleanupReview(null)
    setError('')
    setZipName(zip.name)
    setIsParsing(true)
    setParseProgress({ done: 0, total: 0 })

    try {
      const extracted = await parseMenuZip(zip, (done, total) => setParseProgress({ done, total }))
      let existingMenuMedia = []
      try {
        existingMenuMedia = await fetchMenuMedia()
      } catch {
        setError('Existing uploads could not be checked. You can still review the ZIP; replacement verification will run before any cleanup.')
      }
      const prepared = await Promise.all(extracted.map(async (item) => {
        const categoryResult = findCategoryForFolders(item.folders || [], categories)
        const validFile = item.file && !item.issue
        const previewUrl = validFile ? URL.createObjectURL(item.file) : ''
        if (previewUrl) previewUrls.current.add(previewUrl)
        let existingMatch = null
        if (validFile && existingMenuMedia.length) {
          const digest = await crypto.subtle.digest('SHA-256', await item.file.arrayBuffer())
          const fingerprint = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
          const matches = existingMenuMedia.filter((media) => media.fingerprint === fingerprint)
          if (matches.length === 1) {
            const candidate = matches[0]
            const categoryId = String(candidate.categoryId?._id || candidate.categoryId || '')
            const menuItemId = String(candidate.menuItemId?._id || candidate.menuItemId || '')
            const menuItem = menuItems.find((entry) => String(entry._id) === menuItemId)
            if (candidate.section === 'menu' && menuItem && String(getItemCategoryId(menuItem)) === categoryId
              && categories.some((category) => String(category._id) === categoryId)) {
              existingMatch = { categoryId, menuItemId, mediaId: String(candidate._id) }
            }
          }
        }
        return {
          ...item,
          groupKey: (item.folders || []).join('/') || '(root)',
          folderLabel: categoryResult.folderLabel || item.folder,
          detectedCategoryId: existingMatch?.categoryId || categoryResult.categoryId,
          categoryId: existingMatch?.categoryId || categoryResult.categoryId,
          categoryAmbiguous: categoryResult.ambiguous,
          menuItemChoice: existingMatch?.menuItemId,
          alreadyVerified: Boolean(existingMatch),
          alreadyMediaId: existingMatch?.mediaId || '',
          previewUrl,
          status: item.issue ? 'invalid' : existingMatch ? 'success' : 'review',
          resultMessage: existingMatch ? 'Existing MongoDB record matches this image fingerprint and category/item association.' : '',
        }
      }))
      setEntries(prepared)
      if (prepared.length === 0) setError('No supported image files were found in this ZIP.')
      else if (prepared.length === 143 && prepared.every((entry) => entry.alreadyVerified)) {
        setReplaceExisting(true)
        setIsPreparingCleanup(true)
        try {
          const plan = await buildCleanupPlan(prepared)
          setCleanupReview(plan)
          setHasReport(true)
        } catch (reviewError) {
          setError(reviewError.message || 'Could not verify the complete replacement set. Existing media was preserved.')
        } finally {
          setIsPreparingCleanup(false)
        }
      }
    } catch (parseError) {
      setError(parseError.message || 'Unable to read this ZIP archive.')
      setZipName('')
    } finally {
      setIsParsing(false)
    }
  }

  function setGroupCategory(groupKey, categoryId) {
    setEntries((current) => current.map((entry) => (
      entry.groupKey === groupKey
        ? { ...entry, categoryId, menuItemChoice: undefined, status: entry.issue ? 'invalid' : 'review' }
        : entry
    )))
    setHasReport(false)
  }

  function setImageMenuItem(entryId, menuItemChoice) {
    setEntries((current) => current.map((entry) => (
      entry.id === entryId ? { ...entry, menuItemChoice, status: entry.issue ? 'invalid' : 'review' } : entry
    )))
    setHasReport(false)
  }

  async function runUploads(retryOnly = false) {
    const validEntries = entries.filter((entry) => !entry.issue)
    const readyEntries = validEntries.filter((entry) => (
      entry.categoryId && getResolvedMenuItem(entry, categories, menuItems)
      && !entry.alreadyVerified
      && (!retryOnly || entry.status === 'failed')
      && (!retryOnly || entry.categoryId)
    ))
    const allAlreadyVerified = replaceExisting && !retryOnly && validEntries.length === entries.length
      && validEntries.length > 0 && validEntries.every((entry) => entry.alreadyVerified)
    if (readyEntries.length === 0 && !allAlreadyVerified) {
      setError(retryOnly ? 'There are no failed uploads ready to retry.' : 'Map at least one image to a category and menu item before uploading.')
      return
    }

    if (replaceExisting && !retryOnly && (
      validEntries.length !== entries.length
      || validEntries.some((entry) => !entry.categoryId || !getResolvedMenuItem(entry, categories, menuItems))
    )) {
      setError('Replacement requires every image to be valid and mapped to one menu item. Resolve all unmatched and invalid images first.')
      return
    }

    let oldMenuMedia = []
    if (replaceExisting) {
      try {
        const existing = await fetchMenuMedia()
        const categoryIds = new Set(categories.map((category) => String(category._id)))
        const itemIds = new Set(menuItems.map((item) => String(item._id)))
        const alreadyVerifiedIds = new Set(entries.filter((entry) => entry.alreadyVerified).map((entry) => entry.alreadyMediaId))
        oldMenuMedia = existing.filter((media) => (
          media.section === 'menu'
          && categoryIds.has(String(media.categoryId?._id || media.categoryId || ''))
          && itemIds.has(String(media.menuItemId?._id || media.menuItemId || ''))
          && !alreadyVerifiedIds.has(String(media._id))
        ))
      } catch (loadError) {
        setError(loadError.message || 'Could not inspect existing menu images. No upload or cleanup was started.')
        return
      }
    }

    const unmatchedCount = retryOnly ? 0 : validEntries.length - readyEntries.length
    const message = retryOnly
      ? `Retry ${readyEntries.length} failed image upload${readyEntries.length === 1 ? '' : 's'}? Existing menu images will remain until all ${entries.length} new images are verified.`
      : replaceExisting
        ? `${readyEntries.length} new images will upload; ${entries.length - readyEntries.length} already have matching verified records. Verify the full ${entries.length}-image set, then review a separate confirmation before removing ${oldMenuMedia.length} old menu records. Continue?`
        : `Upload ${readyEntries.length} mapped image${readyEntries.length === 1 ? '' : 's'}? ${unmatchedCount} image${unmatchedCount === 1 ? '' : 's'} will remain unmatched. Continue?`
    if (!window.confirm(message)) return

    setError('')
    setIsUploading(true)
    setHasReport(false)
    setUploadProgress({ done: 0, total: readyEntries.length })
    const pendingIds = new Set(readyEntries.map((entry) => entry.id))
    setEntries((current) => current.map((entry) => {
      if (pendingIds.has(entry.id)) return { ...entry, status: 'uploading', resultMessage: '' }
      if (!retryOnly && !entry.issue && (!entry.categoryId || !getResolvedMenuItem(entry, categories, menuItems))) {
        return { ...entry, status: 'unmatched', resultMessage: 'Needs category or menu item mapping.' }
      }
      return entry
    }))

    let completed = 0
    let uploadedAny = false
    const bulkUploadId = crypto.randomUUID()
    for (const entry of readyEntries) {
      const menuItemId = getResolvedMenuItem(entry, categories, menuItems)
      const menuItem = menuItems.find((item) => item._id === menuItemId)
      const formData = new FormData()
      formData.append('image', entry.file)
      formData.append('section', 'menu')
      formData.append('title', menuItem.name)
      formData.append('altText', menuItem.name)
      formData.append('categoryId', entry.categoryId)
      formData.append('menuItemId', menuItemId)
      formData.append('bulkUploadId', bulkUploadId)

      try {
        const response = await uploadMedia(formData)
        uploadedAny = true
        setEntries((current) => current.map((item) => item.id === entry.id
          ? { ...item, status: 'success', resultMessage: 'Uploaded; awaiting association verification.', mediaRecordId: response.media?._id || '' }
          : item))
      } catch (uploadError) {
        const isDuplicate = uploadError.status === 409 && /already been uploaded|duplicate/i.test(uploadError.message || '')
        setEntries((current) => current.map((item) => item.id === entry.id
          ? { ...item, status: isDuplicate ? 'duplicate' : 'failed', resultMessage: isDuplicate ? 'Duplicate image skipped.' : uploadError.message || 'Upload failed.' }
          : item))
      }
      completed += 1
      setUploadProgress({ done: completed, total: readyEntries.length })
    }

    if (replaceExisting) {
      try {
        const mediaRecords = await fetchMenuMedia()
        const newRecordIds = new Set()
        const verifiedEntries = []
        for (const entry of entries.filter((item) => !item.issue)) {
          const menuItemId = getResolvedMenuItem(entry, categories, menuItems)
          const digest = await crypto.subtle.digest('SHA-256', await entry.file.arrayBuffer())
          const fingerprint = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
          const record = mediaRecords.find((media) => (
            media.fingerprint === fingerprint
            && String(media.categoryId?._id || media.categoryId) === String(entry.categoryId)
            && String(media.menuItemId?._id || media.menuItemId) === String(menuItemId)
          ))
          if (record) {
            newRecordIds.add(String(record._id))
            verifiedEntries.push(entry.id)
            setEntries((current) => current.map((item) => item.id === entry.id
              ? { ...item, status: 'success', mediaRecordId: record._id, resultMessage: 'Verified in MongoDB with the selected category and menu item.' }
              : item))
          } else {
            setEntries((current) => current.map((item) => item.id === entry.id
              ? { ...item, status: 'failed', resultMessage: 'Verification failed: no matching menu media record was found. Existing images were preserved.' }
              : item))
          }
        }

        if (verifiedEntries.length !== entries.length) {
          setReplacementReport({ oldRemoved: 0, verified: verifiedEntries.length, cleanup: 'Not started; one or more new records failed verification.' })
          setIsUploading(false)
          setHasReport(true)
          if (uploadedAny) onUploaded?.()
          return
        }

        setIsPreparingCleanup(true)
        try {
          const plan = await buildCleanupPlan(entries)
          if (plan.verifiedIds.size !== verifiedEntries.length || [...newRecordIds].some((id) => !plan.verifiedIds.has(id))) {
            throw new Error('Verified image records changed during review. No media was removed; reload the cleanup review.')
          }
          setCleanupReview(plan)
          setReplacementReport(null)
        } finally {
          setIsPreparingCleanup(false)
        }
      } catch (verificationError) {
        setReplacementReport({ oldRemoved: 0, verified: 0, cleanup: `Not started; verification could not complete: ${verificationError.message || 'unknown error'}` })
      } finally {
        setIsReplacing(false)
        setIsUploading(false)
        setHasReport(true)
        if (uploadedAny) onUploaded?.()
      }
      return
    }

    if (uploadedAny) onUploaded?.()
    setIsUploading(false)
    setHasReport(true)
  }

  async function reviewAndReplaceOldImages() {
    if (!cleanupReview || isReplacing || isPreparingCleanup) return
    setError('')
    setIsPreparingCleanup(true)
    try {
      const freshPlan = await buildCleanupPlan(entries)
      const ids = (values) => values.map(String).sort().join('|')
      if (ids([...freshPlan.verifiedIds]) !== ids([...cleanupReview.verifiedIds])
        || ids(freshPlan.candidates.map((media) => media._id)) !== ids(cleanupReview.candidates.map((media) => media._id))) {
        setCleanupReview(freshPlan)
        setError('The verified images or old-image candidates changed. Review the refreshed summary before continuing.')
        return
      }

      const deleteIds = new Set(freshPlan.candidates.map((media) => String(media._id)))
      if ([...freshPlan.verifiedIds].some((id) => deleteIds.has(id))) {
        throw new Error('Safety check failed: a verified new image appeared in the deletion list.')
      }

      const confirmed = window.confirm(
        `Replace old menu images? Preserve ${freshPlan.verifiedRecords.length} verified new records. Remove ${freshPlan.candidates.length} old menu records. Cloudinary assets: ${freshPlan.cloudinaryDelete} eligible for deletion, ${freshPlan.cloudinaryRetain} retained because they are referenced. Other website media is excluded.`,
      )
      if (!confirmed) return

      setIsPreparingCleanup(false)
      setIsReplacing(true)
      const outcomes = new Map()
      for (const media of freshPlan.candidates) {
        try {
          const result = await deleteMedia(media._id, { bulk: true })
          outcomes.set(String(media._id), { ok: true, cloudinary: result.cloudinaryCleanup || 'unknown' })
        } catch (deleteError) {
          outcomes.set(String(media._id), { ok: false, error: deleteError.message || 'Delete failed' })
        }
      }

      const currentMenuMedia = await fetchMenuMedia()
      const currentById = new Map(currentMenuMedia.map((media) => [String(media._id), media]))
      const preserved = freshPlan.verifiedRecords.filter((media) => {
        const current = currentById.get(String(media._id))
        return current && current.fingerprint === media.fingerprint
          && String(current.categoryId?._id || current.categoryId) === String(media.categoryId?._id || media.categoryId)
          && String(current.menuItemId?._id || current.menuItemId) === String(media.menuItemId?._id || media.menuItemId)
      }).length
      const deletedIds = new Set(freshPlan.candidates.filter((media) => !currentById.has(String(media._id))).map((media) => String(media._id)))
      let cloudinaryDeleted = 0
      let cloudinaryRetained = 0
      let cloudinaryAlreadyMissing = 0
      let cloudinaryFailed = 0
      for (const outcome of outcomes.values()) {
        if (!outcome.ok || outcome.cloudinary === 'failed' || outcome.cloudinary === 'unknown') cloudinaryFailed += 1
        else if (outcome.cloudinary === 'deleted') cloudinaryDeleted += 1
        else if (outcome.cloudinary === 'already_missing') cloudinaryAlreadyMissing += 1
        else if (outcome.cloudinary === 'referenced' || outcome.cloudinary === 'not_applicable') cloudinaryRetained += 1
      }
      const categoryResults = freshPlan.categoryCounts.map((category) => {
        const categoryId = categories.find((item) => item.name === category.name)?._id
        const records = freshPlan.candidates.filter((media) => String(categoryId) === String(media.categoryId?._id || media.categoryId))
        return { ...category, removed: records.filter((media) => deletedIds.has(String(media._id))).length }
      })
      setReplacementReport({
        verified: preserved,
        preserved,
        oldTotal: freshPlan.candidates.length,
        oldRemoved: deletedIds.size,
        oldFailed: freshPlan.candidates.length - deletedIds.size,
        cloudinaryDeleted,
        cloudinaryRetained,
        cloudinaryAlreadyMissing,
        cloudinaryFailed,
        categoryResults,
        deleteFailures: [...outcomes.entries()].filter(([, result]) => !result.ok).map(([id, result]) => `${id}: ${result.error}`),
      })
      setCleanupReview(null)
      setHasReport(true)
      if (outcomes.size > 0) window.dispatchEvent(new Event('urban-cafe:media-updated'))
      onUploaded?.()
    } catch (cleanupError) {
      setError(cleanupError.message || 'Cleanup review failed. No deletion was started.')
    } finally {
      setIsPreparingCleanup(false)
      setIsReplacing(false)
    }
  }

  function resetForAnotherZip() {
    if (isUploading || isParsing) return
    revokePreviews()
    setEntries([])
    setZipName('')
    setError('')
    setHasReport(false)
    setCleanupReview(null)
    setUploadProgress({ done: 0, total: 0 })
  }

  const interactionsDisabled = isUploading || isReplacing || isParsing || entries.some((entry) => ['success', 'duplicate'].includes(entry.status))

  return (
    <div className="admin-bulk-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !isUploading && !isParsing) onClose() }}>
      <section className="admin-bulk-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-bulk-title">
        <header className="admin-bulk-heading">
          <div><span>MENU MEDIA LIBRARY</span><h2 id="admin-bulk-title">Bulk Menu Image Upload</h2><p>Review folder and filename matches before sending images through the standard media uploader.</p></div>
          <button type="button" aria-label="Close bulk upload" onClick={onClose} disabled={isUploading || isParsing}><Icon name="close" size={18} /></button>
        </header>

        {!zipName && (
          <label className="admin-bulk-zip-input">
            <span>Select menu image ZIP</span>
            <input type="file" accept=".zip,application/zip" onChange={handleZipChange} disabled={isParsing} />
            <small>ZIP only · image files up to 5 MB each · maximum archive size 250 MB</small>
          </label>
        )}
        {isParsing && <p className="admin-bulk-progress" role="status">Reading ZIP contents{parseProgress.total ? ` · ${parseProgress.done} of ${parseProgress.total}` : '…'}</p>}
        {error && <p className="admin-upload-error" role="alert">{error}</p>}

        {entries.length > 0 && (
          <>
            <div className="admin-bulk-summary">
              <strong>{zipName}</strong>
              <span>{entries.length} image files detected</span>
              {isUploading && <span>Uploading {uploadProgress.done} of {uploadProgress.total}</span>}
              {isReplacing && <span>Removing old menu records safely…</span>}
            </div>

            <label className="admin-bulk-replace-option">
              <input type="checkbox" checked={replaceExisting} onChange={(event) => setReplaceExisting(event.target.checked)} disabled={interactionsDisabled || hasReport} />
              <span><strong>Replace existing menu dish images</strong><small>Upload and verify every mapped image first. Existing menu media is removed only after a separate confirmation.</small></span>
            </label>

            {hasReport && (
              <section className="admin-bulk-report" aria-label="Bulk upload report" role="status">
                <h3>Upload report</h3>
                <div className="admin-bulk-totals">
                  <span>{summary.total} detected</span><span>{summary.success} uploaded</span><span>{summary.duplicates} duplicate skips</span><span>{summary.unmatched} unmatched</span><span>{summary.failed} failed</span><span>{summary.invalid} invalid</span>
                </div>
                <div className="admin-bulk-category-report">
                  {reportByCategory.map(([label, counts]) => <p key={label}><strong>{label}</strong><span>{counts.success} uploaded · {counts.duplicates} duplicates · {counts.unmatched} unmatched · {counts.failed} failed · {counts.invalid} invalid</span></p>)}
                </div>
                {replacementReport && <div className="admin-bulk-replacement-report"><h4>Replacement report</h4><p>New records preserved: {replacementReport.preserved ?? replacementReport.verified} of {entries.length}</p><p>Old records removed: {replacementReport.oldRemoved} of {replacementReport.oldTotal}{replacementReport.oldFailed ? `; ${replacementReport.oldFailed} failed` : ''}</p>{replacementReport.cloudinaryDeleted !== undefined ? <><p>Cloudinary assets deleted: {replacementReport.cloudinaryDeleted}</p><p>Cloudinary assets retained: {replacementReport.cloudinaryRetained}</p><p>Cloudinary assets already missing: {replacementReport.cloudinaryAlreadyMissing}</p><p>Cloudinary cleanup failures: {replacementReport.cloudinaryFailed}</p></> : <p>Cloudinary cleanup: {replacementReport.cleanup}</p>}{replacementReport.categoryResults?.map((category) => <p key={category.name}>{category.name}: {category.removed} of {category.records} old records removed</p>)}{replacementReport.deleteFailures?.map((failure) => <p className="admin-bulk-error" key={failure}>{failure}</p>)}</div>}
              </section>
            )}

            {cleanupReview && (
              <section className="admin-bulk-replacement-review" aria-label="Old menu image replacement review">
                <h3>Replacement cleanup review</h3>
                <div className="admin-bulk-replacement-totals">
                  <span><strong>{cleanupReview.verifiedRecords.length}</strong> new records verified and protected</span>
                  <span><strong>{cleanupReview.candidates.length}</strong> old menu records eligible for removal</span>
                  <span><strong>{cleanupReview.cloudinaryDelete}</strong> Cloudinary assets eligible for deletion</span>
                  <span><strong>{cleanupReview.cloudinaryRetain}</strong> assets retained because they are referenced</span>
                </div>
                <div className="admin-bulk-category-report">
                  {cleanupReview.categoryCounts.map((category) => <p key={category.name}><strong>{category.name}</strong><span>{category.records} old records · {category.cloudinaryDelete} assets to delete · {category.cloudinaryRetain} retained</span></p>)}
                </div>
                <p className="admin-bulk-review-note">The deletion set contains only old menu media associated with these categories and their menu items. The 143 verified new records are excluded.</p>
              </section>
            )}

            <div className="admin-bulk-groups">
              {groups.map((group) => (
                <section className="admin-bulk-group" key={group.key}>
                  <header>
                    <div><h3>{group.label}</h3><p>{group.images.length} image{group.images.length === 1 ? '' : 's'} in this folder{group.ambiguous ? ' · category alias matches multiple existing categories' : ''}</p></div>
                    <label><span>Existing category</span><select value={group.categoryId} onChange={(event) => setGroupCategory(group.key, event.target.value)} disabled={interactionsDisabled}><option value="">Map to a category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label>
                  </header>
                  <div className="admin-bulk-image-list">
                    {group.images.map((entry) => {
                      const matches = getItemMatches(entry, categories, menuItems)
                      const selectedMenuItemId = getResolvedMenuItem(entry, categories, menuItems)
                      const categoryMenuItems = menuItems.filter((item) => String(getItemCategoryId(item)) === String(entry.categoryId))
                      const menuItem = menuItems.find((item) => item._id === selectedMenuItemId)
                      const rowStatus = entry.issue
                        ? 'Invalid'
                        : entry.status === 'review'
                          ? selectedMenuItemId && entry.categoryId ? 'Ready' : 'Needs mapping'
                          : entry.status
                      return (
                        <article className="admin-bulk-image-row" key={entry.id}>
                          <div className="admin-bulk-thumb">{entry.previewUrl ? <img src={entry.previewUrl} alt={`Preview ${entry.fileName}`} /> : <Icon name="document" size={20} />}</div>
                          <div className="admin-bulk-file"><strong title={entry.fileName}>{entry.fileName}</strong><small>{entry.path}</small>{entry.issue && <small className="admin-bulk-error">{entry.issue}</small>}</div>
                          <label className="admin-bulk-item-select"><span>Matched menu item</span><select value={selectedMenuItemId} onChange={(event) => setImageMenuItem(entry.id, event.target.value)} disabled={interactionsDisabled || !entry.categoryId || Boolean(entry.issue)}><option value="">{matches.length > 1 ? 'Multiple matches — choose item' : 'Select menu item'}</option>{categoryMenuItems.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select>{!entry.issue && entry.categoryId && !selectedMenuItemId && <small>{matches.length > 1 ? `${matches.length} exact matches; manual choice required.` : 'No exact filename match; choose manually.'}</small>}{menuItem && <small>Will upload to {menuItem.name}</small>}</label>
                          <span className={`admin-bulk-status is-${entry.status}`}>{rowStatus}</span>
                          {entry.resultMessage && <small className={`admin-bulk-result is-${entry.status}`}>{entry.resultMessage}</small>}
                        </article>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>

            <footer className="admin-bulk-actions">
              <button className="button button-outline" type="button" onClick={onClose} disabled={isUploading || isParsing}>Close</button>
              {hasReport && <button className="button button-outline" type="button" onClick={resetForAnotherZip} disabled={isUploading}>Choose another ZIP</button>}
              {summary.failed > 0 && <button className="button button-outline" type="button" onClick={() => runUploads(true)} disabled={isUploading}>Retry failed ({summary.failed})</button>}
              {cleanupReview && <button className="button button-primary" type="button" onClick={reviewAndReplaceOldImages} disabled={isReplacing || isPreparingCleanup}>{isPreparingCleanup ? 'Rechecking records…' : 'Review Old Images and Replace'}</button>}
              <button className="button button-primary" type="button" onClick={() => runUploads(false)} disabled={isUploading || isParsing || hasReport || !entries.some((entry) => !entry.issue && entry.categoryId && getResolvedMenuItem(entry, categories, menuItems))}>{isUploading ? 'Uploading…' : 'Confirm & Upload'}</button>
            </footer>
          </>
        )}
      </section>
    </div>
  )
}
