const DEFAULT_PRESENTATION = Object.freeze({
  fit: 'cover',
  position: '50% 50%',
  scale: 1,
})

const CATEGORY_PRESENTATION = Object.freeze({
  burgers: { fit: 'cover', position: '50% 54%', scale: 1 },
  pizza: { fit: 'cover', position: '50% 53%', scale: 1 },
  wraps: { fit: 'cover', position: '50% 52%', scale: 1 },
  starters: { fit: 'cover', position: '50% 52%', scale: 1 },
  sandwiches: { fit: 'cover', position: '50% 50%', scale: 1 },
  sandwich: { fit: 'cover', position: '50% 50%', scale: 1 },
  nachos: { fit: 'cover', position: '50% 53%', scale: 1 },
  grilledsandwich: { fit: 'cover', position: '50% 50%', scale: 1 },
  grilledsandwiches: { fit: 'cover', position: '50% 50%', scale: 1 },
  soup: { fit: 'cover', position: '50% 47%', scale: 1 },
  waffles: { fit: 'cover', position: '50% 53%', scale: 1 },
  freshjuices: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  freshjuice: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  milkshakes: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  thickshakes: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  classicshakes: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  mocktails: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  soda: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  coffee: { fit: 'contain', position: '50% 50%', scale: 0.96 },
  lassi: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  crushjuices: { fit: 'contain', position: '50% 50%', scale: 0.9 },
  fruitsalad: { fit: 'cover', position: '50% 52%', scale: 1 },
})

export function getMenuImagePresentation(category) {
  const categoryName = typeof category === 'string' ? category : category?.name || ''
  const key = categoryName.toLowerCase().replace(/[^a-z]/g, '')
  const configured = CATEGORY_PRESENTATION[key]
  if (configured) return configured
  if (/\b(juice|juices|shake|shakes|lassi|soda|mocktails?|coffee|smoothies?|beverages?|drinks?|tea)\b/i.test(categoryName)) {
    return { fit: 'contain', position: '50% 50%', scale: 0.9 }
  }
  return DEFAULT_PRESENTATION
}
