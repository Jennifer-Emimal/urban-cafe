import { useEffect, useState } from 'react'
import Icon from '../Icon.jsx'
import { fetchMedia, fetchMenuItems } from '../../services/api.js'
import AdminMediaManager from './AdminMediaManager.jsx'

async function fetchAllMenuMedia(categoryId) {
  const media = []
  let page = 1
  let totalPages

  do {
    const response = await fetchMedia({
      section: 'menu',
      categoryId,
      page,
      limit: 100,
    })
    media.push(...(response.media || []))
    totalPages = response.pagination?.totalPages || 1
    page += 1
  } while (page <= totalPages)

  return media
}

export default function AdminCategoryMedia({ category, menuItems: initialMenuItems = [], onBack }) {
  const [media, setMedia] = useState([])
  const [fetchedMenuData, setFetchedMenuData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [requestVersion, setRequestVersion] = useState(0)

  const categoryMenuItems = fetchedMenuData?.categoryId === category._id
    ? fetchedMenuData.items
    : initialMenuItems

  useEffect(() => {
    const refreshMedia = () => setRequestVersion((current) => current + 1)
    window.addEventListener('urban-cafe:media-updated', refreshMedia)
    return () => window.removeEventListener('urban-cafe:media-updated', refreshMedia)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadCategoryMedia() {
      setIsLoading(true)
      setError('')

      try {
        const [allMedia, menuItemResponse] = await Promise.all([
          fetchAllMenuMedia(category._id),
          fetchMenuItems({ category: category._id, includeUnavailable: true }),
        ])
        if (!cancelled) {
          setMedia(allMedia)
          setFetchedMenuData({
            categoryId: category._id,
            items: menuItemResponse.menuItems || [],
          })
        }
      } catch {
        if (!cancelled) setError('Unable to load images for this category.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadCategoryMedia()

    return () => {
      cancelled = true
    }
  }, [category._id, requestVersion])

  return (
    <section>
      <div className="admin-breadcrumb">
        <button type="button" onClick={onBack}>Categories</button>
        <span>/</span>
        <strong>{category.name}</strong>
      </div>

      <div className="admin-content-heading admin-category-heading">
        <div>
          <div className="section-kicker"><span /> CATEGORY IMAGES</div>
          <h1>{category.name}</h1>
          <p>Images assigned to this category using its MongoDB category ID.</p>
        </div>
        <button className="button button-outline" type="button" onClick={onBack}>
          <Icon name="arrow-left" size={14} />
          Back to categories
        </button>
      </div>

      <section className="admin-category-menu-items">
        <h2>Existing menu items</h2>
        <div>
          {categoryMenuItems.map((item) => (
            <span key={item._id}>{item.name}</span>
          ))}
        </div>
      </section>

      <AdminMediaManager
        media={media}
        contextLabel={`Category: ${category.name}`}
        emptyMessage="No images are assigned to this category yet."
        isLoading={isLoading}
        error={error}
        onRetry={() => setRequestVersion((current) => current + 1)}
        onUploaded={() => setRequestVersion((current) => current + 1)}
        section="menu"
        category={category}
        menuItems={categoryMenuItems}
      />
    </section>
  )
}
