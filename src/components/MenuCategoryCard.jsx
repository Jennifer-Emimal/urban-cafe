import Icon from './Icon.jsx'

export default function MenuCategoryCard({ item, imageUrl, index }) {
  return (
    <article className="menu-card">
      <img src={imageUrl} alt={item.name} loading={index > 4 ? 'lazy' : 'eager'} />
      <div className="menu-card-copy">
        <span className="menu-card-name">{item.name}</span>
        <span className="menu-card-price">{item.price}</span>
      </div>
      <a className="menu-card-arrow" href="#contact" aria-label={`Visit us to ask about ${item.name}`}>
        <Icon name="arrow" size={14} />
      </a>
    </article>
  )
}
