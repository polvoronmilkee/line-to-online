import { useEffect, useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router'
import { useSession } from '../../hooks/useSession.js'
import { getProfile, signOut } from '../../services/authService.js'
import * as placeholder from '../../data/placeholderVendor.js'
import VendorBottomNav from './VendorBottomNav.jsx'

// Shell for every /vendor page: checks the user is a vendor and holds the
// stall's data, so edits on one page show up on the others. The data is
// placeholder and lives in memory until it's backed by Supabase.
export default function VendorLayout() {
  const navigate = useNavigate()
  const { user } = useSession()
  // undefined while loading, null if the profile couldn't be fetched.
  const [profile, setProfile] = useState(undefined)

  const [menuItems, setMenuItems] = useState(placeholder.menuItems)
  const [businessHours, setBusinessHours] = useState(placeholder.businessHours)
  const [closures, setClosures] = useState(placeholder.closures)
  const [stall, setStall] = useState(placeholder.stall)

  useEffect(() => {
    getProfile(user.id)
      .then(setProfile)
      .catch(() => setProfile(null))
  }, [user.id])

  if (profile === undefined) return <main className="min-h-dvh bg-lto-cream" />
  if (profile?.role !== 'vendor') return <Navigate to="/home" replace />

  // Merges `changes` into each item whose id is a key, e.g. { 'fb-201': { stock: 20 } }.
  function updateItems(changesById) {
    setMenuItems((items) => items.map((item) => (changesById[item.id] ? { ...item, ...changesById[item.id] } : item)))
  }

  function saveItem(item) {
    setMenuItems((items) =>
      items.some((existing) => existing.id === item.id)
        ? items.map((existing) => (existing.id === item.id ? item : existing))
        : [...items, item]
    )
  }

  async function logout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  const context = {
    profile,
    logout,
    menuItems,
    updateItems,
    saveItem,
    businessHours,
    setBusinessHours,
    closures,
    setClosures,
    stall,
    setStall,
  }

  return (
    <div className="min-h-dvh bg-lto-cream pb-36 lg:pb-16">
      <Outlet context={context} />
      <VendorBottomNav />
    </div>
  )
}
