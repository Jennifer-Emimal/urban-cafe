import { useMemo, useState } from 'react'
import MenuCategoryCard from './MenuCategoryCard.jsx'

export default function MenuPage({
  menuItems,
  categories = [],
  isLoading = false,
  apiError = null,
  onOpen,
}) {
  const [activeCategory, setActiveCategory] = useState('All')

  const filterCategories = useMemo(() => {
    const names = categories.length > 0
      ? categories.map((category) => category.name).filter(Boolean)
      : [...new Set(menuItems.map((item) => item.category).filter(Boolean))]

    return ['All', ...names]
  }, [categories, menuItems])

  const selectedCategory = filterCategories.includes(activeCategory) ? activeCategory : 'All'

  const visibleItems = useMemo(() => (
    selectedCategory === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory)
  ), [selectedCategory, menuItems])

  return (
    <main className="menu-page">
      <section className="menu-page-hero">
        <div className="section-kicker"><span /> FULL MENU</div>
        <h1>Explore Every<br /><em>Urban Cafe Favourite</em></h1>
        <p>Browse all of our food and drink categories, then open any card to see ingredients, customization options and availability.</p>
      </section>

      <section className="menu-page-content" aria-labelledby="full-menu-title">
        <h2 id="full-menu-title">Our Complete Menu</h2>
        <div className="menu-page-filters" role="group" aria-label="Filter full menu by category">
          {filterCategories.map((category) => (
            <button
              className={selectedCategory === category ? 'active' : ''}
              type="button"
              aria-pressed={selectedCategory === category}
              key={category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        {isLoading && (
          <p className="menu-empty">Loading menu...</p>
        )}
        {apiError && (
          <p className="menu-empty">{apiError}</p>
        )}
        {!isLoading && !apiError && visibleItems.length === 0 && (
          <p className="menu-empty">No menu items found in this category.</p>
        )}
        {!isLoading && !apiError && visibleItems.length > 0 && (
          <div className="menu-grid full-menu-grid">
            {visibleItems.map((item, index) => (
              <MenuCategoryCard
                item={item}
                imageUrl={item.imageUrl}
                index={index}
                key={item._id || `${item.category}-${item.name}`}
                onOpen={onOpen}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
