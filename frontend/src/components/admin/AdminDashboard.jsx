import { useEffect, useState } from 'react'
import { fetchCategories, fetchMenuItems } from '../../services/api.js'
import AdminLayout from './AdminLayout.jsx'
import AdminCategoryList from './AdminCategoryList.jsx'
import AdminCategoryMedia from './AdminCategoryMedia.jsx'
import AdminSectionView from './AdminSectionView.jsx'
import AdminBranding from './AdminBranding.jsx'
import AdminActivityLog from './AdminActivityLog.jsx'
import '../../styles/admin.css'

export default function AdminDashboard({ admin }) {
  const [activeSection, setActiveSection] = useState('categories')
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
          fetchCategories({ all: true }),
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

  function refreshCategoryData() {
    setCategoryDataLoaded(false)
    setCategoryRequestVersion((current) => current + 1)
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
          onDataChanged={refreshCategoryData}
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

    if (activeSection === 'branding') {
      return <AdminBranding />
    }

    if (activeSection === 'activity-log') {
      return <AdminActivityLog />
    }

    return null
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
