import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useSession } from '../hooks/useSession.js'
import Button from '../components/Button.jsx'
import { getProfile, signOut } from '../services/authService.js'
import CustomerHome from './CustomerHome.jsx'

// Landing page after login: the customer home page, or a placeholder for
// vendors until the vendor home page is built.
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
  if (role !== 'vendor') return <CustomerHome onLogout={handleLogout} />

  const name = profile?.full_name ?? user.user_metadata?.full_name ?? user.email

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-lto-cream px-6 text-center">
      {profile?.avatar_url && (
        <img src={profile.avatar_url} alt="" className="mb-6 h-24 w-24 rounded-full object-cover" />
      )}
      <h1 className="text-4xl leading-[0.95] text-lto-orange sm:text-5xl">Hi, {name}!</h1>
      <p className="mt-2 text-sm text-lto-orange">
        You&apos;re logged in as a vendor. The vendor home page is coming soon.
      </p>
      <div className="mt-10 w-full max-w-xs">
        <Button variant="outline" onClick={handleLogout}>
          Log Out
        </Button>
      </div>
    </main>
  )
}
