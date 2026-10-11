import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useSession } from '../hooks/useSession.js'
import { getProfile, signOut } from '../services/authService.js'
import CustomerHome from './CustomerHome.jsx'

// Landing page after login: the customer home page, or the vendor pages
// for vendors.
export default function Home() {
  const navigate = useNavigate()
  const { user } = useSession()
  // undefined while loading, null if the profile couldn't be fetched.
  const [profile, setProfile] = useState(undefined)

  useEffect(() => {
    getProfile(user.id)
      .then(setProfile)
      .catch(() => setProfile(null))
  }, [user.id])

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  if (profile === undefined) return <main className="min-h-dvh bg-lto-cream" />

  const role = profile?.role ?? 'student'
  if (role === 'vendor') return <Navigate to="/vendor" replace />

  return <CustomerHome onLogout={handleLogout} />
}
