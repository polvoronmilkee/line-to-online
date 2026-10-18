import { createContext, useContext } from 'react'

export const CartContext = createContext(null)

// { lines, count, add, setQuantity, remove, removeStall }. See CartProvider.
export const useCart = () => useContext(CartContext)
