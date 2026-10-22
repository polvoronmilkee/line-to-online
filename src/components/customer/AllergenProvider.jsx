// AllergenProvider.jsx

import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMyAllergens, saveMyAllergens } from '../../services/customerService.js'
import { supabase } from '../../utils/supabaseClient.js'
import { AllergenContext } from './AllergenContext.js'

const NONE = []

// Loads the signed-in customer's allergens ({ id, name }) once, so dish cards and the details
// page can flag matching dishes without each fetching them.
export default function AllergenProvider({ children }) {
  // useSession only has a value inside RequireAuth, and this provider sits above
  // the routes, so it follows Supabase's auth state directly.
  const [userId, setUserId] = useState(null)
  const [mine, setMine] = useState(NONE)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return
    let active = true
    getMyAllergens(userId)
      .then((list) => active && setMine(list))
      .catch(() => {}) // dishes simply show no warnings if this fails
    return () => {
      active = false
    }
  }, [userId])

  const save = useCallback(
    async (allergenIds) => {
      await saveMyAllergens(userId, allergenIds)
      setMine(await getMyAllergens(userId))
    },
    [userId],
  )

  const value = useMemo(() => {
    const allergens = userId ? mine : NONE
    const lower = new Set(allergens.map(({ name }) => name.toLowerCase()))
    return {
      allergens,
      save,
      // The dish's allergens that the customer listed on their profile.
      matchesFor: (item) => (item.allergens ?? []).filter((name) => lower.has(name.toLowerCase())),
    }
  }, [userId, mine, save])

  return <AllergenContext.Provider value={value}>{children}</AllergenContext.Provider>
}