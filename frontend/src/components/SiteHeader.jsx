import { useState } from 'react'
import Icon from './Icon.jsx'

export default function SiteHeader({ logo, theme, onThemeChange, isFranchisePage = false, isStoryPage = false, isMenuPage = false, isGalleryPage = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const sectionHref = (id) => isFranchisePage || isStoryPage || isMenuPage || isGalleryPage ? `/#${id}` : `#${id}`
  const navigation = [
    ['Home', sectionHref('home')],
    ['Menu', '/menu'],
    ['Our Story', '/our-story'],
    ['Franchise', '/franchise'],
    ['Gallery', '/gallery'],
    ['Contact', sectionHref('contact')],
  ]

  return (
    <header className="site-header">
      <a className="brand" href={sectionHref('home')} aria-label="The Urban Cafe home">
        {logo?.imageUrl
          ? <img className="site-logo" src={logo.imageUrl} alt={logo.altText || 'The Urban Cafe'} />
          : <span className="brand-mark"><Icon name="coffee" size={22} /></span>}
        <span className="brand-name">THE URBAN <b>CAFE</b><small>PIZZA · BURGERS · SHAKES · MORE</small></span>
      </a>
      <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        {navigation.map(([label, href]) => (
          <a className={(label === 'Franchise' ? isFranchisePage : label === 'Our Story' ? isStoryPage : label === 'Menu' ? isMenuPage : label === 'Gallery' ? isGalleryPage : label === 'Home' && !isFranchisePage && !isStoryPage && !isMenuPage && !isGalleryPage) ? 'is-active' : ''} key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
        ))}
      </nav>
      <div className="header-actions">
        <div className="theme-toggle" role="group" aria-label="Choose color theme">
          <button className={theme === 'light' ? 'active' : ''} onClick={() => onThemeChange('light')} aria-label="Use light theme" aria-pressed={theme === 'light'}>
            <Icon name="sun" size={14} />
          </button>
          <button className={theme === 'dark' ? 'active' : ''} onClick={() => onThemeChange('dark')} aria-label="Use dark theme" aria-pressed={theme === 'dark'}>
            <Icon name="moon" size={13} />
          </button>
        </div>
        <button className="mobile-menu icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}>
          <span className="hamburger">{menuOpen ? <><i /><i /></> : <><i /><i /><i /></>}</span>
        </button>
      </div>
    </header>
  )
}
