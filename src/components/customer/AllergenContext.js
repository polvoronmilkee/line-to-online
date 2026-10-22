// allergenContext.js

import { createContext, useContext } from 'react'

// Without a provider (logged out), nothing matches and saving does nothing.
export const AllergenContext = createContext({
  allergens: [],
  save: async () => {},
  matchesFor: () => [],
})

export const useAllergens = () => useContext(AllergenContext)