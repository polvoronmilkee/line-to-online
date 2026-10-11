// Stock rules shared by the menu, inventory and low stock pages.

// At or below this share of an item's maximum stock, it's flagged as low.
const LOW_STOCK_RATIO = 0.35

export const isLowStock = (item) => item.stock > 0 && item.stock <= item.maxStock * LOW_STOCK_RATIO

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

// Items matching the search text and category.
export function filterItems(items, { query, category }) {
  const needle = query.trim().toLowerCase()
  return items.filter(
    (item) =>
      (!category || item.category === category) &&
      (!needle || item.name.toLowerCase().includes(needle) || item.sku.toLowerCase().includes(needle))
  )
}
