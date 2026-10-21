import { useEffect, useMemo, useState } from 'react'
import { useSession } from '../../hooks/useSession.js'
import { CartContext } from './cartContext.js'

// The customer's cart, kept on this device per account so it survives a
// refresh. Nothing is reserved until checkout places the order, so stock
// is checked again then.
//
// A line: { key, menuItemId, stallId, stallName, name, price, imageUrl,
//           quantity, cutlery, note }. The same dish with different
//           utensils or note is a separate line.
export default function CartProvider({ children }) {
  const session = useSession()
  const storageKey = session ? `lto-cart-${session.user.id}` : null
  const [cart, setCart] = useState(() => ({ key: storageKey, lines: read(storageKey) }))

  // Switching accounts loads that account's cart.
  const lines = cart.key === storageKey ? cart.lines : read(storageKey)

  useEffect(() => {
    if (!storageKey) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(lines))
    } catch {
      // Storage is blocked; the cart just won't survive a refresh.
    }
  }, [storageKey, lines])

  const value = useMemo(() => {
    const update = (change) => setCart({ key: storageKey, lines: change(lines) })
    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      add(line) {
        const key = `${line.menuItemId}|${line.cutlery}|${line.note.trim()}`
        update((current) =>
          current.some((l) => l.key === key)
            ? current.map((l) => (l.key === key ? { ...l, quantity: l.quantity + line.quantity } : l))
            : [...current, { ...line, note: line.note.trim(), key }],
        )
      },
      setQuantity(key, quantity) {
        update((current) => current.map((l) => (l.key === key ? { ...l, quantity: Math.max(1, quantity) } : l)))
      },
      remove(key) {
        update((current) => current.filter((l) => l.key !== key))
      },
      removeStall(stallId) {
        update((current) => current.filter((l) => l.stallId !== stallId))
      },
      clear() {
        update(() => [])
      },
    }
  }, [lines, storageKey])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

function read(storageKey) {
  if (!storageKey) return []
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}
