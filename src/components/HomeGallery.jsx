import { useRef } from 'react'
import Icon from './Icon.jsx'
import { BrandedPlaceholder, SafeMediaImage } from './MediaSlot.jsx'

export default function HomeGallery({ media = [], isLoading = false }) {
  const trackRef = useRef(null)

  function scrollTrack(direction) {
    const track = trackRef.current
    if (!track) return

    const firstImage = track.querySelector('img')
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const step = firstImage ? firstImage.getBoundingClientRect().width + gap : 280
    const maxScroll = track.scrollWidth - track.clientWidth
    const target = Math.max(0, Math.min(maxScroll, track.scrollLeft + direction * step))
    track.scrollTo({ left: target, behavior: 'smooth' })
  }

  return (
    <section className="gallery-section" id="gallery">
      <div className="gallery-title">
        <div className="section-kicker">A PEEK INTO URBAN CAFE</div>
        <h2>Food, Drinks &amp;<br />Cafe Ambience</h2>
        {media.length > 0 && (
          <div className="gallery-arrows">
            <button type="button" aria-label="Previous gallery images" onClick={() => scrollTrack(-1)}>
              <Icon name="arrow-left" size={14} />
            </button>
            <button type="button" aria-label="Next gallery images" onClick={() => scrollTrack(1)}>
              <Icon name="arrow" size={14} />
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="gallery-empty-state" role="status">
          <p>Loading gallery...</p>
        </div>
      ) : media.length === 0 ? (
        <div className="gallery-empty-state" role="status">
          <span className="brand-mark"><Icon name="coffee" size={20} /></span>
          <div>
            <strong>Gallery photos coming soon</strong>
            <p>Photos uploaded through the admin dashboard will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="gallery-grid" ref={trackRef}>
          {media.map((item) => (
            <SafeMediaImage
              key={item._id || item.publicId || item.imageUrl}
              media={item}
              alt={item.altText || item.title}
              loading="lazy"
              onClick={() => scrollTrack(1)}
              fallback={<BrandedPlaceholder className="gallery-item-placeholder" compact />}
            />
          ))}
        </div>
      )}
    </section>
  )
}
