import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { AuthContext, useSession } from '../hooks/useSession.js'
import { supabase } from '../utils/supabaseClient.js'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <div className="min-h-dvh bg-lto-cream" />

  return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>
}

// For pages that need a logged-in user.
export function RequireAuth({ children }) {
  return useSession() ? children : <Navigate to="/login" replace />
}

// For pages that only make sense when logged out.
export function GuestOnly({ children }) {
  return useSession() ? <Navigate to="/home" replace /> : children
}
