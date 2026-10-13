import { useState } from 'react'
import { useVendor } from '../../hooks/useVendor.js'

// Stock counts typed in but not yet saved, for the inventory and low stock
// pages. Saving an item with stock above zero also makes it available again.
export function useStockDrafts() {
  const { menuItems, updateItems } = useVendor()
  const [drafts, setDrafts] = useState({})
  const [savingIds, setSavingIds] = useState([])
  const [error, setError] = useState('')

  const stockOf = (item) => drafts[item.id] ?? item.stock
  const setStock = (item, stock) => setDrafts((current) => ({ ...current, [item.id]: stock }))
  const dirtyIds = menuItems.filter((item) => stockOf(item) !== item.stock).map((item) => item.id)
  const isSaving = (id) => savingIds.includes(id)

  async function commit(ids) {
    if (ids.length === 0) return
    const changes = {}
    for (const id of ids) {
      const stock = drafts[id]
      changes[id] = stock > 0 ? { stock, isAvailable: true } : { stock }
    }
    setSavingIds((current) => [...current, ...ids])
    setError('')
    try {
      await updateItems(changes)
      setDrafts((current) => {
        const next = { ...current }
        for (const id of ids) delete next[id]
        return next
      })
    } catch (err) {
      console.error(err)
      setError("We couldn't save the stock counts. Check your connection and try again.")
    } finally {
      setSavingIds((current) => current.filter((id) => !ids.includes(id)))
    }
  }

  return { stockOf, setStock, dirtyIds, commit, isSaving, saving: savingIds.length > 0, error }
}
