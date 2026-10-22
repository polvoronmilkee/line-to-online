import { useCallback, useEffect, useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router'
import { useSession } from '../../hooks/useSession.js'
import { getProfile, signOut } from '../../services/authService.js'
import * as vendorService from '../../services/vendorService.js'
import VendorBottomNav from './VendorBottomNav.jsx'

// Shell for every /vendor page: checks the user is a vendor, loads the
// stall's data from Supabase and shares it with the pages, so a save on one
// page shows up on the others. Each action writes to the database first and
// only updates the shared state once the write succeeds.
export default function VendorLayout() {
  const navigate = useNavigate()
  const { user } = useSession()
  // undefined while loading, null if the profile couldn't be fetched.
  const [profile, setProfile] = useState(undefined)
  // undefined while loading, null if loading failed.
  const [data, setData] = useState(undefined)

  const load = useCallback(() => {
    vendorService
      .loadVendorData(user.id)
      .then(setData)
      .catch((error) => {
        console.error(error)
        setData(null)
      })
  }, [user.id])

  useEffect(() => {
    getProfile(user.id)
      .then(setProfile)
      .catch(() => setProfile(null))
  }, [user.id])

  useEffect(() => {
    if (profile?.role === 'vendor') load()
  }, [profile, load])

  if (profile === undefined) return <main className="min-h-dvh bg-lto-cream" />
  if (profile?.role !== 'vendor') return <Navigate to="/home" replace />
  if (data === undefined) return <LoadingScreen />
  if (data === null) {
    return (
      <ErrorScreen
        onRetry={() => {
          setData(undefined)
          load()
        }}
      />
    )
  }
  // First login: no stall yet, so set one up.
  if (!data.stall) return <Navigate to="/vendor/setup" replace />

  const { stall } = data
  const patch = (changes) => setData((current) => ({ ...current, ...changes }))

  // Saves `changesById`, e.g. { [id]: { stock: 20 } }, and merges it into the items.
  async function updateItems(changesById) {
    await vendorService.updateMenuItems(changesById)
    setData((current) => ({
      ...current,
      menuItems: current.menuItems.map((item) => (changesById[item.id] ? { ...item, ...changesById[item.id] } : item)),
    }))
  }

  // Creates the item when it has no id. Returns the saved item.
  async function saveItem(item) {
    const saved = await vendorService.saveMenuItem(stall.id, item)
    setData((current) => ({
      ...current,
      menuItems: current.menuItems.some((existing) => existing.id === saved.id)
        ? current.menuItems.map((existing) => (existing.id === saved.id ? saved : existing))
        : [saved, ...current.menuItems],
    }))
    return saved
  }

  async function removeItem(id) {
    await vendorService.archiveMenuItem(id)
    setData((current) => ({ ...current, menuItems: current.menuItems.filter((item) => item.id !== id) }))
  }

  // Returns the hours and closures as saved.
  async function saveSchedule(schedule) {
    const saved = await vendorService.saveSchedule(stall.id, schedule)
    patch(saved)
    return saved
  }

  async function saveStall(changes) {
    patch({ stall: await vendorService.updateStall(stall.id, changes) })
  }

  const uploadImage = (kind, file) => vendorService.uploadStallImage(user.id, kind, file)

  async function logout() {
    try {
      await signOut()
    } finally {
      navigate('/login', { replace: true })
    }
  }

  const context = {
    profile,
    logout,
    stall,
    saveStall,
    uploadImage,
    categories: data.categories,
    allergens: data.allergens,
    menuItems: data.menuItems,
    updateItems,
    saveItem,
    removeItem,
    businessHours: data.businessHours,
    closures: data.closures,
    saveSchedule,
  }

  return (
    <div className="min-h-dvh bg-lto-cream pb-36 lg:pb-16">
      <Outlet context={context} />
      <VendorBottomNav />
    </div>
  )
}

function LoadingScreen() {
  return (
    <main className="min-h-dvh bg-lto-cream" aria-busy="true">
      <div className="h-44 rounded-b-3xl bg-lto-primary" />
      <div className="mx-auto max-w-6xl animate-pulse space-y-4 px-4 pt-6 sm:px-6 lg:px-10">
        <div className="h-24 rounded-2xl bg-neutral-200" />
        <div className="h-48 rounded-2xl bg-neutral-200" />
      </div>
    </main>
  )
}

function ErrorScreen({ onRetry }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-lto-cream p-5 text-center">
      <p className="text-neutral-700">We couldn't load your stall. Check your connection and try again.</p>
      <button type="button" onClick={onRetry} className="rounded-xl bg-lto-primary px-5 py-2.5 text-sm font-bold text-lto-on-primary">
        Try again
      </button>
    </main>
  )
}
