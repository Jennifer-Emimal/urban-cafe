import { useEffect, useMemo, useState } from 'react'
import Icon from './components/Icon.jsx'
import FranchisePage from './components/FranchisePage.jsx'
import MenuCategoryCard from './components/MenuCategoryCard.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import { menuFilters, menuItems } from './data/menu.js'

const featuredCategories = [
  { name: 'Pizza', filter: 'Pizza', icon: 'pizza' },
  { name: 'Burgers', filter: 'Burgers', icon: 'burger' },
  { name: 'Wraps', filter: 'Wraps', icon: 'wrap' },
  { name: 'Starters', filter: 'More', icon: 'fries' },
  { name: 'Sandwiches', filter: 'Sandwiches', icon: 'sandwich' },
  { name: 'Shakes', filter: 'Shakes', icon: 'shake' },
  { name: 'Juices', filter: 'Juices', icon: 'shake' },
  { name: 'Waffles', filter: 'More', icon: 'waffle' },
  { name: 'Desserts', filter: 'More', icon: 'badge' },
]

const benefits = [
  { title: 'Fresh Ingredients', copy: 'We use quality and freshly sourced ingredients.', icon: 'leaf' },
  { title: 'Delicious Food', copy: 'A wide range of flavours for every craving.', icon: 'chef' },
  { title: 'Cozy Ambience', copy: 'A perfect spot to relax, meet and unwind.', icon: 'group' },
  { title: 'Great Service', copy: 'Friendly, quick and always with a smile.', icon: 'badge' },
  { title: 'Value for Money', copy: 'Tasty food at reasonable prices.', icon: 'wallet' },
]

const galleryImages = [
  { image: 'photo-1513456852971-30c0b8199d4d', alt: 'Loaded cafe nachos' },
  { image: 'photo-1565299624946-b28f40a0ae38', alt: 'Freshly baked pizza with herbs' },
  { image: 'photo-1572490122747-3968b75cc699', alt: 'Chocolate milkshake topped with cream' },
  { image: 'photo-1562376552-0d160a2f238d', alt: 'Waffles topped with berries' },
  { image: 'photo-1546173159-315724a31696', alt: 'Fresh colourful juice' },
]

const photo = (id, width = 720) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('urban-cafe-theme') || 'dark')
  const [activeFilter, setActiveFilter] = useState('All')
  const isFranchisePage = window.location.pathname.replace(/\/+$/, '') === '/franchise'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('urban-cafe-theme', theme)
  }, [theme])

  useEffect(() => {
    document.title = isFranchisePage
      ? 'Franchise with The Urban Cafe'
      : 'The Urban Cafe — Good Food, Great Mood'
    const description = document.querySelector('meta[name="description"]')
    if (description) {
      description.content = isFranchisePage
        ? 'Explore franchise opportunities with The Urban Cafe and bring a welcoming neighbourhood cafe experience to your community.'
        : 'Good food, great mood. Discover The Urban Cafe, your neighbourhood happy place.'
    }
  }, [isFranchisePage])

  const visibleItems = useMemo(() => {
    if (activeFilter === 'All') return menuItems.slice(0, 5)
    if (activeFilter === 'More') return menuItems.filter((item) => item.filter === 'More')
    return menuItems.filter((item) => item.filter === activeFilter)
  }, [activeFilter])

  function showMenu(filter = 'All') {
    setActiveFilter(filter)
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="site-shell">
      <SiteHeader theme={theme} onThemeChange={setTheme} isFranchisePage={isFranchisePage} />

      {isFranchisePage ? <FranchisePage /> : <main>
        <section className="hero" id="home">
          <div className="hero-room" />
          <div className="hero-shade" />
          <div className="hero-food hero-burger"><img src={photo('photo-1568901346375-23c9450c58cd', 1000)} alt="" /></div>
          <div className="hero-food hero-shake"><img src={photo('photo-1572490122747-3968b75cc699', 520)} alt="" /></div>
          <div className="hero-script">The Urban<br />Cafe</div>
          <div className="hero-content">
            <div className="eyebrow"><span /> A GATHERING SPOT FOR FOOD LOVERS</div>
            <h1>Good Food.<br /><em>Great Mood.</em><br />Always at <i>Urban Cafe</i></h1>
            <p>Delicious bites, refreshing drinks and a cozy vibe all in one place. Come, eat, relax, and make memories at The Urban Cafe.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#menu">Explore Menu <Icon name="arrow" size={15} /></a>
              <a className="button button-outline" href="#about">Our Story <Icon name="arrow" size={15} /></a>
            </div>
          </div>
        </section>

        <section className="category-dock" aria-label="Popular menu categories">
          {featuredCategories.map((category, index) => (
            <button className={`category-tile${index === 0 ? ' featured' : ''}`} key={category.name} onClick={() => showMenu(category.filter)}>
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
              <div className="menu-filters" role="group" aria-label="Filter menu categories">
                {menuFilters.map((filter) => (
                  <button className={activeFilter === filter ? 'active' : ''} key={filter} onClick={() => setActiveFilter(filter)}>
                    {filter}
                  </button>
                ))}
              </div>
              <div className="menu-grid">
                {visibleItems.map((item, index) => (
                  <MenuCategoryCard item={item} imageUrl={photo(item.image, 640)} index={index} key={item.name} />
                ))}
              </div>
              {activeFilter !== 'All' && activeFilter !== 'More' && visibleItems.length === 0 && (
                <p className="menu-empty">More of this menu is waiting to be discovered at the cafe.</p>
              )}
            </div>
          </div>
        </section>

        <section className="story-section" id="about">
          <div className="story-image"><img src={photo('photo-1559339352-11d035aa65de', 1100)} alt="The Urban Cafe's warm, welcoming dining room" loading="lazy" /></div>
          <div className="story-copy">
            <div className="section-kicker"><span /> OUR STORY</div>
            <h2>More Than Just Food.</h2>
            <p>The Urban Cafe is a cozy space where great food, conversations and happy moments come together. A place to eat, unwind and feel at home.</p>
            <a className="button button-primary" href="#contact">Know Our Story <Icon name="arrow" size={15} /></a>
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

        <section className="gallery-section" id="gallery">
          <div className="gallery-title">
            <div className="section-kicker">FOOD GALLERY</div>
            <h2>A Peek Into<br />Our Delights</h2>
            <div className="gallery-arrows" aria-hidden="true"><span>←</span><span>→</span></div>
          </div>
          <div className="gallery-grid">
            {galleryImages.map((item) => (
              <img key={item.alt} src={photo(item.image, 560)} alt={item.alt} loading="lazy" />
            ))}
          </div>
        </section>

      </main>}

      <SiteFooter isFranchisePage={isFranchisePage} />
    </div>
  )
}

export default App
