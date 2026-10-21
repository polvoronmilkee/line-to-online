import { useEffect, useState } from 'react'
import { listFavoriteMenuItemIds, toggleFavoriteMenuItem } from '../services/favoriteService.js'

// Saved dish ids for the star buttons on food cards. Loading is best-effort:
// if it fails the pages still work with no dish starred.
export function useFavoriteMenuItems(userId) {
  const [favorites, setFavorites] = useState(() => new Set())

  useEffect(() => {
    if (!userId) return
    let active = true
    listFavoriteMenuItemIds(userId)
      .then((ids) => active && setFavorites(new Set(ids)))
      .catch(() => active && setFavorites(new Set()))
    return () => {
      active = false
    }
  }, [userId])

  // The star flips at once; it flips back if saving fails.
  async function toggleFavorite(menuItemId) {
    if (!userId) return
    const wasFavorite = favorites.has(menuItemId)
    setFavorites((current) => {
      const next = new Set(current)
      if (wasFavorite) next.delete(menuItemId)
      else next.add(menuItemId)
      return next
    })
    try {
      await toggleFavoriteMenuItem(userId, menuItemId)
    } catch {
      setFavorites((current) => {
        const next = new Set(current)
        if (wasFavorite) next.add(menuItemId)
        else next.delete(menuItemId)
        return next
      })
    }
  }

  return { favorites, toggleFavorite }
}
