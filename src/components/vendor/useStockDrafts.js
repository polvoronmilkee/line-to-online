import { useState } from 'react'
import { useVendor } from '../../hooks/useVendor.js'

// Stock counts typed in but not yet saved, for the inventory and low stock
// pages. Only the stock is saved: an item the vendor switched off stays off,
// and an item at 0 already shows as sold out until it's restocked.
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
      changes[id] = { stock: drafts[id] }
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
