import { useEffect, useState } from 'react'
import { fetchMedia } from '../../services/api.js'
import AdminMediaManager from './AdminMediaManager.jsx'

async function fetchAllMedia(section) {
  const media = []
  let page = 1
  let totalPages

  do {
    const response = await fetchMedia({ section, page, limit: 100 })
    media.push(...(response.media || []))
    totalPages = response.pagination?.totalPages || 1
    page += 1
  } while (page <= totalPages)

  return media
}

export default function AdminSectionView({
  label,
  section,
}) {
  const [media, setMedia] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [requestVersion, setRequestVersion] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadSectionMedia() {
      setIsLoading(true)
      setError('')

      try {
        const allMedia = await fetchAllMedia(section)
        if (!cancelled) setMedia(allMedia)
      } catch {
        if (!cancelled) setError('Unable to load images for this section.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadSectionMedia()

    return () => {
      cancelled = true
    }
  }, [section, requestVersion])

  return (
    <section>
      <div className="admin-breadcrumb">
        <span>Website Sections</span>
        <span>/</span>
        <strong>{label}</strong>
      </div>

      <div className="admin-content-heading">
        <div>
          <div className="section-kicker"><span /> WEBSITE IMAGES</div>
          <h1>{label}</h1>
          <p>Manage images assigned to this website container.</p>
        </div>
      </div>

      <AdminMediaManager
        media={media}
        contextLabel={label}
        emptyMessage={`No images are assigned to ${label.toLowerCase()} yet.`}
        isLoading={isLoading}
        error={error}
        onRetry={() => setRequestVersion((current) => current + 1)}
        onUploaded={() => setRequestVersion((current) => current + 1)}
        section={section}
      />
    </section>
  )
}
