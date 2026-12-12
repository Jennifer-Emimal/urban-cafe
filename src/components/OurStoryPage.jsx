import Icon from './Icon.jsx'
import { BrandedPlaceholder, SafeMediaImage } from './MediaSlot.jsx'

export default function OurStoryPage({ media = [] }) {
  const heroMedia = media.find((item) => /^(our-story\.)?hero$/i.test(item.usageKey || '')) || media[0]
  const extraMedia = media.filter((item) => item !== heroMedia)

  return (
    <main className="our-story-page">
      <section className="our-story-hero">
        <div className="our-story-hero-copy">
          <div className="section-kicker"><span /> OUR STORY</div>
          <h1>More Than<br /><em>Just Food.</em></h1>
          <p>The Urban Cafe began with a simple idea: create a welcoming neighbourhood space where good food, conversations and happy moments come together.</p>
        </div>
        <SafeMediaImage
          media={heroMedia}
          alt={heroMedia?.altText || heroMedia?.title || "The Urban Cafe's warm, welcoming dining room"}
          fallback={<BrandedPlaceholder className="our-story-hero-placeholder" />}
        />
      </section>

      <section className="our-story-content">
        <div>
          <h2>A Place to Feel at Home</h2>
          <p>We bring together comforting flavours, freshly prepared favourites and a cozy atmosphere designed for unhurried meals and genuine connection.</p>
          <p>From quick bites with friends to relaxed family gatherings, every visit is shaped by warm service and an inviting cafe experience.</p>
        </div>
        <div className="our-story-values">
          <article><Icon name="leaf" size={30} /><h3>Fresh Choices</h3><p>Quality ingredients and flavours made for every craving.</p></article>
          <article><Icon name="group" size={30} /><h3>Shared Moments</h3><p>A comfortable place for conversations, celebrations and everyday memories.</p></article>
          <article><Icon name="chef" size={30} /><h3>Made with Care</h3><p>Thoughtful preparation and friendly service in every visit.</p></article>
        </div>
      </section>

      {extraMedia.length > 0 && (
        <section className="our-story-gallery" aria-label="Our story photos">
          <div className="our-story-gallery-grid">
            {extraMedia.map((item) => (
              <SafeMediaImage
                key={item._id || item.publicId || item.imageUrl}
                media={item}
                alt={item.altText || item.title}
                loading="lazy"
                fallback={<BrandedPlaceholder className="our-story-extra-placeholder" compact />}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
