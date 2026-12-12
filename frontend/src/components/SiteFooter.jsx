import Icon from './Icon.jsx'

export default function SiteFooter({ logo, isFranchisePage = false, isStoryPage = false, isMenuPage = false, isGalleryPage = false }) {
  const sectionHref = (id) => isFranchisePage || isStoryPage || isMenuPage || isGalleryPage ? `/#${id}` : `#${id}`

  return (
    <footer className={`site-footer${isFranchisePage ? ' franchise-footer' : ''}`}>
      <a className="brand footer-brand" href={sectionHref('home')}>
        {logo?.imageUrl ? <img className="site-logo" src={logo.imageUrl} alt={logo.altText || 'The Urban Cafe'} /> : <><span className="brand-mark"><Icon name="coffee" size={22} /></span><span className="brand-name">THE URBAN <b>CAFE</b><small>PIZZA · BURGERS · SHAKES · MORE</small></span></>}
      </a>
      <nav className="footer-links" aria-label="Quick links">
        <a href={sectionHref('home')}>Home</a>
        <a href="/menu">Menu</a>
        <a href="/franchise">Franchise</a>
        <a href="/gallery">Gallery</a>
        <a href={sectionHref('contact')}>Contact</a>
      </nav>
      <div className="footer-social"><b>Follow Us</b><div><span><Icon name="instagram" size={16} /></span><span className="facebook-mark">f</span><span><Icon name="youtube" size={17} /></span></div></div>
      <div className="footer-bottom">© {new Date().getFullYear()} The Urban Cafe. All Rights Reserved.</div>
      {isFranchisePage && <><Icon className="footer-decoration footer-decoration-left" name="leaf" size={38} /><Icon className="footer-decoration footer-decoration-right" name="leaf" size={38} /></>}
    </footer>
  )
}
