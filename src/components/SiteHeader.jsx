import { useState } from 'react'
import Icon from './Icon.jsx'

export default function SiteHeader({ theme, onThemeChange, isFranchisePage = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const sectionHref = (id) => isFranchisePage ? `/#${id}` : `#${id}`
  const navigation = [
    ['Home', sectionHref('home')],
    ['Menu', sectionHref('menu')],
    ['Our Story', sectionHref('about')],
    ['Franchise', '/franchise'],
    ['Gallery', sectionHref('gallery')],
    ['Contact', sectionHref('contact')],
  ]

  return (
    <header className="site-header">
      <a className="brand" href={sectionHref('home')} aria-label="The Urban Cafe home">
        <span className="brand-mark"><Icon name="coffee" size={22} /></span>
        <span className="brand-name">THE URBAN <b>CAFE</b><small>PIZZA · BURGERS · SHAKES · MORE</small></span>
      </a>
      <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        {navigation.map(([label, href]) => (
          <a className={(label === 'Franchise' ? isFranchisePage : label === 'Home' && !isFranchisePage) ? 'is-active' : ''} key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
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
        <a className="header-visit" href={sectionHref('contact')}>Visit Us <Icon name="arrow" size={14} /></a>
        <button className="mobile-menu icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}>
          <span className="hamburger">{menuOpen ? <><i /><i /></> : <><i /><i /><i /></>}</span>
        </button>
      </div>
    </header>
  )
}
