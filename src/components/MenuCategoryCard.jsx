import Icon from './Icon.jsx'
import { BrandedPlaceholder, SafeMediaImage } from './MediaSlot.jsx'

export default function MenuCategoryCard({
  item,
  imageUrl,
  index,
  onOpen,
  onImageClick,
}) {
  function handleImageKey(event) {
    if (!onImageClick || (event.key !== 'Enter' && event.key !== ' ')) return
    event.preventDefault()
    onImageClick()
  }

  return (
    <article className="menu-card">
      <SafeMediaImage
        className={onImageClick ? 'menu-card-image-clickable' : ''}
        src={imageUrl}
        alt={item.imageAlt || item.name}
        loading={index > 4 ? 'lazy' : 'eager'}
        role={onImageClick ? 'button' : undefined}
        tabIndex={onImageClick ? 0 : undefined}
        onClick={onImageClick}
        onKeyDown={handleImageKey}
        fallback={(
          <BrandedPlaceholder
            className={`menu-card-placeholder${onImageClick ? ' menu-card-image-clickable' : ''}`}
            compact
          />
        )}
      />
      <div className="menu-card-copy">
        <span className="menu-card-name">{item.name}</span>
      </div>
      <button className="menu-card-arrow" type="button" aria-label={`View details for ${item.name}`} onClick={() => onOpen(item)}>
        <Icon name="arrow" size={14} />
      </button>
    </article>
  )
}
