import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'
import { BrandedPlaceholder, SafeMediaImage } from './MediaSlot.jsx'

export default function FoodDetailDialog({ item, imageUrl, onClose }) {
  const dialogRef = useRef(null)
  const ingredients = item.ingredients || []
  const customizations = item.customizations || []

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) onClose()
  }

  function handleCancel(event) {
    event.preventDefault()
    onClose()
  }

  return (
    <dialog
      className="food-detail-dialog"
      ref={dialogRef}
      aria-labelledby="food-detail-title"
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <article className="food-detail-content">
        <button className="food-detail-close" type="button" aria-label="Close food details" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
        <SafeMediaImage
          className="food-detail-image"
          src={imageUrl}
          alt={item.imageAlt || item.name}
          fallback={<BrandedPlaceholder className="food-detail-placeholder" />}
        />
        <div className="food-detail-copy">
          <div className="section-kicker"><span /> FOOD DETAILS</div>
          <h2 id="food-detail-title">{item.name}</h2>
          <p className="food-detail-description">{item.description}</p>

          <div className="food-detail-section">
            <h3>Ingredients</h3>
            <ul>{ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}</ul>
          </div>

          <div className="food-detail-section">
            <h3>Customization</h3>
            <ul>{customizations.map((option) => <li key={option}>{option}</li>)}</ul>
          </div>

          <p className={`food-detail-status ${item.available ? 'available' : 'unavailable'}`}>
            <span aria-hidden="true" />
            {item.available ? 'Available at the cafe' : 'Currently unavailable'}
          </p>
        </div>
      </article>
    </dialog>
  )
}
