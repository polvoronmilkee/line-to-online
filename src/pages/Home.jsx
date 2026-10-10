import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useSession } from '../hooks/useSession.js'
import Button from '../components/Button.jsx'
import { getProfile, signOut } from '../services/authService.js'

// Placeholder landing page after login, until the student and vendor
// home pages are built.
export default function Home() {
  const navigate = useNavigate()
  const { user } = useSession()
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    getProfile(user.id)
      .then(setProfile)
      .catch(() => setProfile(null))
  }, [user.id])

  const name = profile?.full_name ?? user.user_metadata?.full_name ?? user.email
  const role = profile?.role ?? 'student'

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-lto-cream px-6 text-center">
      {profile?.avatar_url && (
        <img src={profile.avatar_url} alt="" className="mb-6 h-24 w-24 rounded-full object-cover" />
      )}
      <h1 className="text-4xl leading-[0.95] text-lto-orange sm:text-5xl">Hi, {name}!</h1>
      <p className="mt-2 text-sm text-lto-orange">
        You&apos;re logged in as a {role}. The {role} home page is coming soon.
      </p>
      <div className="mt-10 flex w-full max-w-xs flex-col gap-3">
        {role === 'vendor' && (
          <>
            <Button to="/vendor/menu">Manage menu</Button>
            <Button to="/vendor/profile" variant="outline">
              Stall profile
            </Button>
          </>
        )}
        <Button variant="outline" onClick={handleLogout}>
          Log Out
        </Button>
      </div>
    </main>
  )
}
