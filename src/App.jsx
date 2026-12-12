import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from './components/Icon.jsx'
import FranchisePage from './components/FranchisePage.jsx'
import FoodDetailDialog from './components/FoodDetailDialog.jsx'
import ContactSection from './components/ContactSection.jsx'
import FloatingWhatsApp from './components/FloatingWhatsApp.jsx'
import GalleryPage from './components/GalleryPage.jsx'
import HomeGallery from './components/HomeGallery.jsx'
import MenuCategoryCard from './components/MenuCategoryCard.jsx'
import MenuPage from './components/MenuPage.jsx'
import OurStoryPage from './components/OurStoryPage.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import AdminLogin from './components/admin/AdminLogin.jsx'
import AdminRoute from './components/admin/AdminRoute.jsx'
import AdminDashboard from './components/admin/AdminDashboard.jsx'
import { BrandedPlaceholder, SafeMediaImage } from './components/MediaSlot.jsx'
import { fetchWebsiteMedia, fetchCategories, fetchMenuItems, isValidMediaUrl } from './services/api.js'

const featuredCategories = [
  { name: 'Pizza', filters: ['Pizza'], icon: 'pizza' },
  { name: 'Burgers', filters: ['Burgers'], icon: 'burger' },
  { name: 'Wraps', filters: ['Wraps'], icon: 'wrap' },
  { name: 'Starters', filters: ['Starters', 'Nachos', 'Lays', 'Soup'], icon: 'fries' },
  { name: 'Sandwiches', filters: ['Grilled Sandwich'], icon: 'sandwich' },
  { name: 'Shakes', filters: ['Milkshakes', 'Thick Shakes', 'Classic Shakes'], icon: 'shake' },
  { name: 'Juices', filters: ['Fresh Juice', 'Crush Juices'], icon: 'shake' },
  { name: 'Waffles', filters: ['Waffles'], icon: 'waffle' },
  { name: 'Desserts', filters: ['Fruit Salad'], icon: 'badge' },
]

const benefits = [
  { title: 'Fresh Ingredients', copy: 'We use quality and freshly sourced ingredients.', icon: 'leaf' },
  { title: 'Delicious Food', copy: 'A wide range of flavours for every craving.', icon: 'chef' },
  { title: 'Cozy Ambience', copy: 'A perfect spot to relax, meet and unwind.', icon: 'group' },
  { title: 'Great Service', copy: 'Friendly, quick and always with a smile.', icon: 'badge' },
]

function getObjectId(value) {
  if (typeof value === 'string') return value
  return value?._id || value?.id
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('urban-cafe-theme') || 'dark')
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedItem, setSelectedItem] = useState(null)
  const [categories, setCategories] = useState([])
  const [menuItems, setMenuItems] = useState([])
  const [mediaRecords, setMediaRecords] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState(null)
  const menuTrackRef = useRef(null)
  const pathname = window.location.pathname.replace(/\/+$/, '')
  const isFranchisePage = pathname === '/franchise'
  const isStoryPage = pathname === '/our-story'
  const isMenuPage = pathname === '/menu'
  const isGalleryPage = pathname === '/gallery'
  const isAdminLoginPage = pathname === '/admin/login'
  const isAdminDashboardPage = pathname === '/admin/dashboard'

  useEffect(() => {
    if (isAdminLoginPage || isAdminDashboardPage) return undefined

    let cancelled = false

    async function loadMenuData() {
      try {
        const [categoriesResult, menuItemsResult, mediaResult] = await Promise.allSettled([
          fetchCategories(),
          fetchMenuItems(),
          fetchWebsiteMedia(),
        ])

        if (cancelled) return
        if (categoriesResult.status === 'rejected') throw categoriesResult.reason
        if (menuItemsResult.status === 'rejected') throw menuItemsResult.reason

        setCategories(categoriesResult.value.categories)
        setMenuItems(menuItemsResult.value.menuItems)

        if (mediaResult.status === 'fulfilled') {
          setMediaRecords(mediaResult.value)
        } else {
          console.error('Could not load website media:', mediaResult.reason)
          setMediaRecords([])
        }
      } catch (error) {
        if (!cancelled) setApiError(error.message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadMenuData()

    return () => {
      cancelled = true
    }
  }, [isAdminLoginPage, isAdminDashboardPage])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('urban-cafe-theme', theme)
  }, [theme])

  useEffect(() => {
    document.title = isFranchisePage
      ? 'Franchise with The Urban Cafe'
      : isStoryPage
        ? 'Our Story — The Urban Cafe'
        : isMenuPage
          ? 'Full Menu — The Urban Cafe'
          : isGalleryPage
            ? 'Gallery — The Urban Cafe'
            : isAdminLoginPage
              ? 'Admin Login — The Urban Cafe'
              : isAdminDashboardPage
                ? 'Admin Dashboard — The Urban Cafe'
                : 'The Urban Cafe — Good Food, Great Mood'
    const description = document.querySelector('meta[name="description"]')
    if (description) {
      description.content = isFranchisePage
        ? 'Explore franchise opportunities with The Urban Cafe and bring a welcoming neighbourhood cafe experience to your community.'
        : isStoryPage
          ? 'Discover the story, values and welcoming spirit behind The Urban Cafe.'
          : isMenuPage
            ? 'Explore the complete Urban Cafe menu, categories, ingredients and availability.'
            : isGalleryPage
              ? 'Explore Urban Cafe food, drinks and cafe ambience photography.'
              : isAdminLoginPage
                ? 'Secure administrator login for The Urban Cafe.'
                : isAdminDashboardPage
                  ? 'Urban Cafe administrator dashboard.'
                  : 'Good food, great mood. Discover The Urban Cafe, your neighbourhood happy place.'
    }
  }, [isFranchisePage, isStoryPage, isMenuPage, isGalleryPage, isAdminLoginPage, isAdminDashboardPage])

  const mediaBySection = useMemo(() => {
    const grouped = {
      homepage: [],
      menu: [],
      gallery: [],
      'our-story': [],
      franchise: [],
      promotional: [],
      general: [],
    }

    mediaRecords.forEach((media) => {
      if (!isValidMediaUrl(media?.imageUrl)) return
      const target = grouped[media.section]
      if (target) target.push(media)
    })

    return grouped
  }, [mediaRecords])

  const menuImageMap = useMemo(() => {
    const itemMap = new Map()

    mediaBySection.menu.forEach((media) => {
      const menuItemId = getObjectId(media.menuItemId)
      if (!menuItemId || itemMap.has(menuItemId)) return

      itemMap.set(menuItemId, {
        imageUrl: media.imageUrl.trim(),
        altText: media.altText?.trim() || '',
      })
    })

    return itemMap
  }, [mediaBySection.menu])

  const normalizedMenuItems = useMemo(() => {
    const activeCategoryIds = new Set(categories.map((cat) => getObjectId(cat)).filter(Boolean))

    return menuItems
      .filter((item) => {
        if (item.category?.isActive === false) return false
        if (activeCategoryIds.size === 0) return true
        const categoryId = getObjectId(item.category)
        return !categoryId || activeCategoryIds.has(categoryId)
      })
      .map((item) => {
        const itemId = getObjectId(item)
        const categoryId = getObjectId(item.category)
        const matchedMedia = menuImageMap.get(itemId)

        return {
          ...item,
          categoryId,
          category: item.category?.name || item.category,
          available: item.isAvailable,
          imageUrl: matchedMedia?.imageUrl || '',
          imageAlt: matchedMedia?.altText || item.name,
        }
      })
  }, [categories, menuItems, menuImageMap])

  const homepageMedia = mediaBySection.homepage
  const heroMedia = homepageMedia.find((item) => /^(homepage\.)?hero$/i.test(item.usageKey || '')) || homepageMedia[0]
  const homeStoryMedia = mediaBySection['our-story'][0]
    || homepageMedia.find((item) => /^(homepage\.)?story$/i.test(item.usageKey || ''))
  const promotionalMedia = mediaBySection.promotional

  const visibleItems = useMemo(() => {
    if (activeCategory === 'All') return normalizedMenuItems
    const category = featuredCategories.find((item) => item.name === activeCategory)
    return normalizedMenuItems.filter((item) => category?.filters.includes(item.category))
  }, [activeCategory, normalizedMenuItems])

  useEffect(() => {
    menuTrackRef.current?.scrollTo({ left: 0 })
  }, [activeCategory])

  function scrollMenuTrack(direction) {
    const track = menuTrackRef.current
    if (!track) return

    const firstCard = track.querySelector('.menu-card')
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const step = firstCard ? firstCard.getBoundingClientRect().width + gap : 280
    const maxScroll = track.scrollWidth - track.clientWidth
    const target = Math.max(0, Math.min(maxScroll, track.scrollLeft + direction * step))
    track.scrollTo({ left: target, behavior: 'smooth' })
  }

  function showMenu(categoryName) {
    setActiveCategory((current) => (current === categoryName ? 'All' : categoryName))
  }

  if (isAdminLoginPage) {
    return <AdminLogin />
  }

  if (isAdminDashboardPage) {
    return (
      <AdminRoute>
        {({ admin }) => <AdminDashboard admin={admin} />}
      </AdminRoute>
    )
  }

  return (
    <div className="site-shell">
      <SiteHeader theme={theme} onThemeChange={setTheme} isFranchisePage={isFranchisePage} isStoryPage={isStoryPage} isMenuPage={isMenuPage} isGalleryPage={isGalleryPage} />

      {isFranchisePage ? <FranchisePage media={mediaBySection.franchise} /> : isStoryPage ? <OurStoryPage media={mediaBySection['our-story']} /> : isMenuPage ? <MenuPage menuItems={normalizedMenuItems} categories={categories} isLoading={isLoading} apiError={apiError} onOpen={setSelectedItem} /> : isGalleryPage ? <GalleryPage media={mediaBySection.gallery} isLoading={isLoading} /> : <main>
        <section className="hero" id="home">
          <div className="hero-room">
            <SafeMediaImage
              media={heroMedia}
              className="hero-room-image"
              alt={heroMedia?.altText || heroMedia?.title || 'The Urban Cafe'}
              fallback={null}
            />
          </div>
          <div className="hero-shade" />
          {!heroMedia && (
            <div className="hero-brand-showcase" aria-hidden="true">
              <span className="hero-brand-ring">
                <span className="hero-brand-mark"><Icon name="coffee" size={38} /></span>
                <span className="hero-brand-title">THE URBAN <b>CAFE</b></span>
                <small>GOOD FOOD · GREAT MOOD</small>
              </span>
            </div>
          )}
          <div className="hero-script">The Urban<br />Cafe</div>
          <div className="hero-content">
            <div className="eyebrow"><span /> A GATHERING SPOT FOR FOOD LOVERS</div>
            <h1>Good Food.<br /><em>Great Mood.</em><br />Always at <i>Urban Cafe</i></h1>
            <p>Delicious bites, refreshing drinks and a cozy vibe all in one place. Come, eat, relax, and make memories at The Urban Cafe.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="/menu">Explore Menu <Icon name="arrow" size={15} /></a>
            </div>
          </div>
        </section>

        <section className="category-dock" aria-label="Popular menu categories">
          {featuredCategories.map((category) => (
            <button
              className={`category-tile${activeCategory === category.name ? ' featured' : ''}`}
              key={category.name}
              aria-pressed={activeCategory === category.name}
              onClick={() => showMenu(category.name)}
            >
              <Icon name={category.icon} size={26} />
              <span>{category.name}</span>
            </button>
          ))}
        </section>

        <section className="menu-section" id="menu">
          <div className="menu-layout">
            <div className="menu-intro">
              <div className="section-kicker"><span /> OUR MENU</div>
              <h2>A Menu Worth<br />Gathering For</h2>
              <p>From cheesy pizzas to refreshing shakes, explore a variety of flavours made to satisfy every craving.</p>
              <div className="menu-leaf" aria-hidden="true">⌁</div>
            </div>
            <div className="menu-content">
              <div className="menu-arrows menu-section-arrows">
                <button type="button" aria-label="Previous menu images" onClick={() => scrollMenuTrack(-1)}>
                  <Icon name="arrow-left" size={14} />
                </button>
                <button type="button" aria-label="Next menu images" onClick={() => scrollMenuTrack(1)}>
                  <Icon name="arrow" size={14} />
                </button>
              </div>
              <div className="menu-grid home-menu-grid" ref={menuTrackRef}>
                {!isLoading && !apiError && visibleItems.map((item, index) => (
                  <MenuCategoryCard item={item} imageUrl={item.imageUrl} index={index} key={item._id || `${item.category}-${item.name}`} onOpen={setSelectedItem} onImageClick={() => scrollMenuTrack(1)} />
                ))}
              </div>
              {isLoading && (
                <p className="menu-empty">Loading menu...</p>
              )}
              {apiError && (
                <p className="menu-empty">{apiError}</p>
              )}
              {!isLoading && !apiError && visibleItems.length === 0 && (
                <p className="menu-empty">More of this menu is waiting to be discovered at the cafe.</p>
              )}
            </div>
          </div>
        </section>

        <section className="story-section" id="about">
          <div className="story-image">
            <SafeMediaImage
              media={homeStoryMedia}
              alt={homeStoryMedia?.altText || homeStoryMedia?.title || "The Urban Cafe's warm, welcoming dining room"}
              loading="lazy"
              fallback={<BrandedPlaceholder className="story-image-placeholder" />}
            />
          </div>
          <div className="story-copy">
            <div className="section-kicker"><span /> OUR STORY</div>
            <h2>More Than Just Food.</h2>
            <p>The Urban Cafe is a cozy space where great food, conversations and happy moments come together. A place to eat, unwind and feel at home.</p>
            <a className="button button-primary" href="/our-story">Know Our Story <Icon name="arrow" size={15} /></a>
            <div className="story-doodle"><Icon name="coffee" size={82} /></div>
          </div>
        </section>

        <section className="benefits-section">
          <div className="section-kicker centered-kicker"><span /> WHY CHOOSE US</div>
          <h2>The Urban Cafe Experience</h2>
          <div className="benefit-grid">
            {benefits.map((benefit) => (
              <article className="benefit-card" key={benefit.title}>
                <Icon name={benefit.icon} size={30} />
                <h3>{benefit.title}</h3>
                <p>{benefit.copy}</p>
              </article>
            ))}
          </div>
        </section>

        {promotionalMedia.length > 0 && (
          <section className="promo-section" aria-label="Promotions">
            <div className="promo-header">
              <div className="section-kicker"><span /> SPECIALS &amp; HIGHLIGHTS</div>
              <h2>Fresh From Our Kitchen</h2>
            </div>
            <div className="promo-grid">
              {promotionalMedia.map((item) => (
                <article className="promo-card" key={item._id || item.publicId || item.imageUrl}>
                  <SafeMediaImage
                    media={item}
                    alt={item.altText || item.title}
                    loading="lazy"
                    fallback={<BrandedPlaceholder className="promo-card-placeholder" />}
                  />
                  {item.title && <div className="promo-card-caption">{item.title}</div>}
                </article>
              ))}
            </div>
          </section>
        )}

        <HomeGallery media={mediaBySection.gallery} isLoading={isLoading} />
        <ContactSection />

      </main>}
      {selectedItem && (
        <FoodDetailDialog
          item={selectedItem}
          imageUrl={selectedItem.imageUrl}
          onClose={() => setSelectedItem(null)}
        />
      )}

      <SiteFooter isFranchisePage={isFranchisePage} isStoryPage={isStoryPage} isMenuPage={isMenuPage} isGalleryPage={isGalleryPage} />
      <FloatingWhatsApp />
    </div>
  )
}

export default App
