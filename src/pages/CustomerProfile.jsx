// Profile.jsx

import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import AllergenSheet from '../components/customer/AllergenSheet.jsx'
import BottomNav from '../components/customer/BottomNav.jsx'
import { useAllergens } from '../components/customer/AllergenContext.js'
import { ChevronIcon, UserIcon } from '../components/customer/Icons.jsx'
import { useSession } from '../hooks/useSession.js'
import { getProfile, signOut } from '../services/authService.js'
import { listAllergens } from '../services/customerService.js'
import CustomerPage from '../components/customer/CustomerPage.jsx'

// `to` is left out for sections that don't have a page yet.
const MENU = [
  { label: 'Order History', to: '/orders' },
  { label: 'Theme Customization', to: '/theme' },
  { label: 'Notifications', to: '/notifications' },
  { label: 'Loyalty Rewards' },
  { label: 'Help & Support' },
]

// Customer profile: name and photo, the allergen list used for dish warnings,
// shortcuts to other pages and log out.
export default function Profile() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useSession()
  const { allergens, save } = useAllergens()
  const [profile, setProfile] = useState(null)
  const [options, setOptions] = useState([])
  // New accounts arrive with ?setup=allergens so they're asked right away.
  const [sheetOpen, setSheetOpen] = useState(() => searchParams.get('setup') === 'allergens')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    let active = true
    getProfile(user.id)
      .then((row) => active && setProfile(row))
      .catch(() => {}) // the page still works with the placeholder name
    listAllergens()
      .then((rows) => active && setOptions(rows))
      .catch(() => {}) // the sheet explains when the list is empty
    return () => {
      active = false
    }
  }, [user.id])

  function closeSheet() {
    setSheetOpen(false)
    if (searchParams.has('setup')) setSearchParams({}, { replace: true })
  }

  async function handleSave(list) {
    await save(list)
    closeSheet()
  }

  async function handleLogout() {
    setLoggingOut(true)
    await signOut()
    navigate('/login', { replace: true })
  }

  const role = profile?.role ? profile.role[0].toUpperCase() + profile.role.slice(1) : 'Student'

  return (
    <CustomerPage active="profile">
    <div className="min-h-dvh bg-lto-cream">
      <main className="mx-auto w-full max-w-2xl px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-32">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="flex h-10 w-10 items-center justify-center rounded-full text-lto-primary-ink hover:bg-lto-primary-soft"
          >
            <ChevronIcon direction="left" className="h-7 w-7" />
          </button>
          <h1 className="text-4xl text-lto-primary-ink uppercase">Profile</h1>
        </div>

        <section className="mt-6 flex items-center gap-5">
          <div className="flex h-[84px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#d9dde8] text-[#a3a8b8]">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserIcon className="h-16 w-16" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-sans text-2xl font-bold text-lto-black">{profile?.full_name ?? 'Name'}</p>
            <p className="text-base text-lto-black">{role}</p>
          </div>
        </section>

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="mt-7 h-11 w-full rounded-[20px] bg-linear-to-r from-lto-primary via-lto-cream to-lto-primary font-sans font-bold text-lto-primary-ink shadow-md"
        >
          Allergens{allergens.length > 0 && ` (${allergens.length})`}
        </button>

        <ul className="mt-8 flex flex-col gap-2.5">
          {MENU.map(({ label, to }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => to && navigate(to)}
                className="h-[60px] w-full rounded-[20px] border border-lto-primary-line bg-white/40 font-sans font-bold text-lto-primary-ink shadow-md hover:bg-lto-primary-soft"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-8 h-[60px] w-full rounded-[20px] bg-lto-primary font-sans text-lg font-bold text-lto-on-primary shadow-lg hover:brightness-95 disabled:opacity-60"
        >
          {loggingOut ? 'Logging out…' : 'Log out'}
        </button>
      </main>

      <BottomNav active="profile" onNavigate={(id) => navigate(`/${id}`)} />

      <AllergenSheet open={sheetOpen} options={options} initial={allergens.map((a) => a.id)} onClose={closeSheet} onSave={handleSave} />
    </div>
    </CustomerPage>
  )
}