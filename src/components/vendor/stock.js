// Stock rules shared by the menu, inventory and low stock pages.

// At or below the item's own threshold, it's flagged as low.
export const isLowStock = (item) => item.stock > 0 && item.stock <= item.lowStockThreshold

// 'unavailable' | 'low' | 'available'
export function stockStatus(item) {
  if (!item.isAvailable || item.stock === 0) return 'unavailable'
  return isLowStock(item) ? 'low' : 'available'
}

export const statusLabels = {
  available: 'Available',
  low: 'Low Stock',
  unavailable: 'Not Available',
}

export const formatPeso = (amount) =>
  `₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

export const categoryName = (categories, id) => categories.find((category) => category.id === id)?.name ?? 'Uncategorized'

// The categories that at least one item uses, for filter pills.
export const usedCategories = (categories, items) =>
  categories.filter((category) => items.some((item) => item.categoryId === category.id))

// Items matching the search text and category id.
export function filterItems(items, { query, category }) {
  const needle = query.trim().toLowerCase()
  return items.filter(
    (item) => (!category || item.categoryId === category) && (!needle || item.name.toLowerCase().includes(needle))
  )
}
