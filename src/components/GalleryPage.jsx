import Icon from './Icon.jsx'
import { BrandedPlaceholder, SafeMediaImage } from './MediaSlot.jsx'

export default function GalleryPage({ media = [], isLoading = false }) {
  return (
    <main className="gallery-page">
      <section className="gallery-page-hero">
        <div className="section-kicker"><span /> FULL GALLERY</div>
        <h1>A Taste of the<br /><em>Urban Cafe Experience</em></h1>
        <p>Explore our food, refreshing drinks and the warm cafe atmosphere that makes every visit feel special.</p>
      </section>

      <section className="gallery-page-content">
        {isLoading ? (
          <p className="menu-empty">Loading gallery...</p>
        ) : media.length === 0 ? (
          <div className="gallery-empty-panel" role="status">
            <span className="media-placeholder-mark"><Icon name="coffee" size={28} /></span>
            <h2>Gallery photos coming soon</h2>
            <p>No gallery images have been published yet. Uploaded images will appear here automatically.</p>
          </div>
        ) : (
          <div className="gallery-page-grid">
            {media.map((item, index) => (
              <SafeMediaImage
                className={index === 0 ? 'gallery-page-featured' : ''}
                key={item._id || item.publicId || item.imageUrl}
                media={item}
                alt={item.altText || item.title}
                loading={index === 0 ? 'eager' : 'lazy'}
                fallback={(
                  <BrandedPlaceholder
                    className={`gallery-page-placeholder${index === 0 ? ' gallery-page-featured' : ''}`}
                  />
                )}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
