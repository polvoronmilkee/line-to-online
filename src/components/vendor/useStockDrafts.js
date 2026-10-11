import { useState } from 'react'
import { useVendor } from '../../hooks/useVendor.js'

// Stock counts typed in but not yet saved, for the inventory and low stock
// pages. Saving an item with stock above zero also makes it available again.
export function useStockDrafts() {
  const { menuItems, updateItems } = useVendor()
  const [drafts, setDrafts] = useState({})

  const stockOf = (item) => drafts[item.id] ?? item.stock
  const setStock = (item, stock) => setDrafts((current) => ({ ...current, [item.id]: stock }))
  const dirtyIds = menuItems.filter((item) => stockOf(item) !== item.stock).map((item) => item.id)

  function commit(ids, stockFor = (id) => drafts[id]) {
    const changes = {}
    for (const id of ids) {
      const stock = stockFor(id)
      changes[id] = stock > 0 ? { stock, isAvailable: true } : { stock }
    }
    updateItems(changes)
    setDrafts((current) => {
      const next = { ...current }
      for (const id of ids) delete next[id]
      return next
    })
  }

  return { stockOf, setStock, dirtyIds, commit }
}
