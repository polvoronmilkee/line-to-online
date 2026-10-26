import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { AuthContext, useSession } from '../hooks/useSession.js'
import { getProfile } from '../services/authService.js'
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

// For customer pages: a logged-in account that isn't a vendor. Vendor
// accounts go to their dashboard, since they can't order as customers.
export function RequireCustomer({ children }) {
  const session = useSession()
  const role = useRole(session?.user.id)
  if (!session) return <Navigate to="/login" replace />
  if (role === 'vendor') return <Navigate to="/vendor" replace />
  if (role === 'error') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-lto-cream px-6 text-center text-neutral-600">
        <p>We couldn’t check your account. Check your connection.</p>
        <button type="button" onClick={() => window.location.reload()} className="rounded-xl bg-lto-primary px-5 py-2.5 text-sm font-semibold text-lto-on-primary">
          Try again
        </button>
      </div>
    )
  }
  if (!role) return <div className="min-h-dvh bg-lto-cream" />
  return children
}

// Each account's role, fetched once and reused as the customer moves between
// pages. Failures aren't cached, so the next page tries again.
const roleCache = new Map()

// The role, undefined while loading, or 'error' if it couldn't be fetched.
function useRole(userId) {
  const [, setLoaded] = useState(0)
  const [failedFor, setFailedFor] = useState(null)
  useEffect(() => {
    if (!userId || roleCache.has(userId)) return
    let active = true
    getProfile(userId)
      .then((profile) => {
        roleCache.set(userId, profile?.role ?? 'student')
        if (active) setLoaded((n) => n + 1)
      })
      .catch(() => active && setFailedFor(userId))
    return () => {
      active = false
    }
  }, [userId])
  if (!userId) return undefined
  return roleCache.get(userId) ?? (failedFor === userId ? 'error' : undefined)
}

// For pages that only make sense when logged out.
export function GuestOnly({ children }) {
  return useSession() ? <Navigate to="/home" replace /> : children
}
