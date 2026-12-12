import { useEffect, useState } from 'react'
import Icon from '../Icon.jsx'
import { fetchCategories, fetchMenuItems } from '../../services/api.js'
import AdminLayout from './AdminLayout.jsx'
import AdminCategoryList from './AdminCategoryList.jsx'
import AdminCategoryMedia from './AdminCategoryMedia.jsx'
import AdminSectionView from './AdminSectionView.jsx'
import '../../styles/admin.css'

export default function AdminDashboard({ admin }) {
  const [activeSection, setActiveSection] = useState('overview')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categories, setCategories] = useState([])
  const [menuItems, setMenuItems] = useState([])
  const [categoryDataLoaded, setCategoryDataLoaded] = useState(false)
  const [categoryLoading, setCategoryLoading] = useState(false)
  const [categoryError, setCategoryError] = useState('')
  const [categoryRequestVersion, setCategoryRequestVersion] = useState(0)

  useEffect(() => {
    if (activeSection !== 'categories' || categoryDataLoaded) return undefined

    let cancelled = false

    async function loadCategoryData() {
      setCategoryLoading(true)
      setCategoryError('')

      try {
        const [categoryResponse, menuItemResponse] = await Promise.all([
          fetchCategories(),
          fetchMenuItems({ includeUnavailable: true }),
        ])

        if (!cancelled) {
          setCategories(categoryResponse.categories || [])
          setMenuItems(menuItemResponse.menuItems || [])
          setCategoryDataLoaded(true)
        }
      } catch {
        if (!cancelled) setCategoryError('Unable to load category data.')
      } finally {
        if (!cancelled) setCategoryLoading(false)
      }
    }

    loadCategoryData()

    return () => {
      cancelled = true
    }
  }, [activeSection, categoryDataLoaded, categoryRequestVersion])

  function navigate(section) {
    setActiveSection(section)
    setSelectedCategory(null)
  }

  function renderContent() {
    if (activeSection === 'categories') {
      if (selectedCategory) {
        return (
          <AdminCategoryMedia
            category={selectedCategory}
            menuItems={menuItems.filter((item) => {
              const categoryId = item.category?._id || item.category
              return categoryId === selectedCategory._id
            })}
            onBack={() => setSelectedCategory(null)}
          />
        )
      }

      return (
        <AdminCategoryList
          categories={categories}
          menuItems={menuItems}
          isLoading={categoryLoading}
          error={categoryError}
          onRetry={() => setCategoryRequestVersion((current) => current + 1)}
          onSelect={setSelectedCategory}
        />
      )
    }

    if (activeSection === 'gallery') {
      return <AdminSectionView label="Gallery Images" section="gallery" />
    }

    if (activeSection === 'homepage') {
      return <AdminSectionView label="Homepage Images" section="homepage" />
    }

    if (activeSection === 'our-story') {
      return <AdminSectionView label="Our Story Images" section="our-story" />
    }

    if (activeSection === 'franchise') {
      return <AdminSectionView label="Franchise Images" section="franchise" />
    }

    if (activeSection === 'promotional') {
      return (
        <AdminSectionView
          label="Promotional Images"
          section="promotional"
        />
      )
    }

    if (activeSection === 'settings') {
      return (
        <section className="admin-data-state">
          <h1>Settings</h1>
          <p>Settings management is coming soon.</p>
        </section>
      )
    }

    return (
      <>
        <section className="admin-welcome">
          <div>
            <div className="section-kicker"><span /> ADMIN OVERVIEW</div>
            <h1>Welcome to Urban Cafe Admin</h1>
            <p>Manage the images and content that shape the Urban Cafe website.</p>
          </div>
        </section>

        <section className="admin-overview-grid" aria-label="Media overview">
          <article className="admin-overview-card admin-media-summary">
            <div className="admin-card-icon"><Icon name="document" size={22} /></div>
            <div>
              <span>Media Library</span>
              <h2>Centralized image management</h2>
              <p>Select Categories or a website section from the sidebar to manage its images.</p>
            </div>
          </article>

          <article className="admin-overview-card admin-empty-card">
            <div className="admin-card-icon"><Icon name="store" size={22} /></div>
            <div>
              <span>Website sections</span>
              <h2>Image containers</h2>
              <p>Homepage, Gallery, Our Story, Franchise and Promotional Images are available from the sidebar.</p>
            </div>
          </article>
        </section>
      </>
    )
  }

  return (
    <AdminLayout
      admin={admin}
      activeSection={activeSection}
      onNavigate={navigate}
    >
      {renderContent()}
    </AdminLayout>
  )
}
