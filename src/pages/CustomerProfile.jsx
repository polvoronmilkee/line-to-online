// Profile.jsx

import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import AllergenSheet from '../components/customer/AllergenSheet.jsx'
import { useAllergens } from '../components/customer/AllergenContext.js'
import { BellIcon, ChevronIcon, StarIcon, UserIcon } from '../components/customer/Icons.jsx'
import { AlertIcon, ClipboardIcon, InfoIcon, PaletteIcon, PencilIcon } from '../components/vendor/Icons.jsx'
import { useImageCrop } from '../hooks/useImageCrop.jsx'
import { useSession } from '../hooks/useSession.js'
import { getProfile, signOut, uploadAvatar } from '../services/authService.js'

const MAX_PHOTO_MB = 5
import { listAllergens } from '../services/customerService.js'
import CustomerPage from '../components/customer/CustomerPage.jsx'
import LogoutDialog from '../components/LogoutDialog.jsx'

// `to` is left out for sections that don't have a page yet; those show "Soon".
const MENU = [
  { label: 'Order History', to: '/orders', Icon: ClipboardIcon },
  { label: 'Theme Customization', to: '/theme', Icon: PaletteIcon },
  { label: 'Notifications', to: '/notifications', Icon: BellIcon },
  { label: 'Loyalty Rewards', Icon: StarIcon },
  { label: 'Help & Support', Icon: InfoIcon },
]

// Shared by the allergens and menu rows: theme colors, so they read well in
// light and dark mode, and a small lift on hover.
const ROW_BUTTON =
  'group flex h-[60px] w-full items-center gap-4 rounded-[20px] bg-lto-primary px-4 text-left font-sans text-lg font-bold text-lto-on-primary shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:brightness-110 active:translate-y-0 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lto-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-lg disabled:hover:brightness-100'

// Customer profile: name and photo, the allergen list used for dish warnings,
// shortcuts to other pages and log out.
export default function Profile() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useSession()
  const { allergens, save } = useAllergens()
  const [profile, setProfile] = useState(null)
  const [profileStatus, setProfileStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [profileAttempt, setProfileAttempt] = useState(0)
  const [loadedPhoto, setLoadedPhoto] = useState(null) // the photo URL once its image has loaded
  const [options, setOptions] = useState([])
  // New accounts arrive with ?setup=allergens so they're asked right away.
  const [sheetOpen, setSheetOpen] = useState(() => searchParams.get('setup') === 'allergens')
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [photoSaving, setPhotoSaving] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const cropper = useImageCrop()

  useEffect(() => {
    let active = true
    getProfile(user.id)
      .then((row) => {
        if (!active) return
        setProfile(row)
        setProfileStatus('ready')
      })
      .catch(() => active && setProfileStatus('error'))
    return () => {
      active = false
    }
  }, [user.id, profileAttempt])

  useEffect(() => {
    let active = true
    listAllergens()
      .then((rows) => active && setOptions(rows))
      .catch(() => {}) // the sheet explains when the list is empty
    return () => {
      active = false
    }
  }, [])

  function retryProfile() {
    setProfileStatus('loading')
    setProfileAttempt((n) => n + 1)
  }

  function closeSheet() {
    setSheetOpen(false)
    if (searchParams.has('setup')) setSearchParams({}, { replace: true })
  }

  async function handleSave(list) {
    await save(list)
    closeSheet()
  }

  // Opens the cropper, then uploads the cropped photo and shows it.
  function pickPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const problem = cropper.open(file, 'avatar', async (cropped) => {
      if (cropped.size > MAX_PHOTO_MB * 1024 * 1024) return setPhotoError(`Photo must be under ${MAX_PHOTO_MB} MB.`)
      setPhotoSaving(true)
      setPhotoError('')
      try {
        const url = await uploadAvatar(user.id, cropped)
        setProfile((current) => ({ ...current, avatar_url: url }))
      } catch (err) {
        console.error(err)
        setPhotoError("We couldn't update your photo. Check your connection and try again.")
      } finally {
        setPhotoSaving(false)
      }
    })
    setPhotoError(problem)
  }

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  const role = profile?.role ? profile.role[0].toUpperCase() + profile.role.slice(1) : 'Student'

  return (
    <CustomerPage active="profile" back>
      <div className="mx-auto w-full max-w-2xl pt-5 lg:pt-8">
        <h1 className="text-4xl text-lto-primary-ink uppercase">Profile</h1>

        <section className="mt-6 flex items-center gap-5" aria-busy={profileStatus === 'loading'}>
          {/* Tap the photo to pick a new one; it's cropped to a circle first. */}
          <label
            className={`relative h-[84px] w-[84px] shrink-0 ${
              profileStatus !== 'ready' ? 'pointer-events-none' : photoSaving ? 'cursor-wait' : 'cursor-pointer'
            }`}
          >
            {/* Pulses while the profile, or the photo itself, is still loading. */}
            <span
              className={`flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#d9dde8] text-[#a3a8b8] ${
                profileStatus === 'loading' || (profile?.avatar_url && loadedPhoto !== profile.avatar_url) ? 'animate-pulse' : ''
              }`}
            >
              {profileStatus === 'loading' ? null : profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt=""
                  onLoad={() => setLoadedPhoto(profile.avatar_url)}
                  className={`h-full w-full object-cover transition-opacity ${
                    photoSaving ? 'opacity-50' : loadedPhoto === profile.avatar_url ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ) : (
                <UserIcon className="h-16 w-16" />
              )}
            </span>
            {profileStatus === 'ready' && (
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-lto-cream bg-lto-primary text-lto-on-primary shadow"
              >
                <PencilIcon className="h-3.5 w-3.5" />
              </span>
            )}
            <span className="sr-only">{profile?.avatar_url ? 'Change profile photo' : 'Add a profile photo'}</span>
            <input type="file" accept="image/*" onChange={pickPhoto} disabled={photoSaving || profileStatus !== 'ready'} className="sr-only" />
          </label>
          <div className="min-w-0">
            {profileStatus === 'loading' && (
              <>
                <p className="animate-pulse font-sans text-2xl font-bold text-neutral-400">Loading…</p>
                <span className="mt-1.5 block h-4 w-20 animate-pulse rounded bg-neutral-200" aria-hidden="true" />
              </>
            )}
            {profileStatus === 'error' && (
              <>
                <p className="text-sm text-neutral-600">We couldn’t load your profile.</p>
                <button type="button" onClick={retryProfile} className="mt-1 text-sm font-semibold text-lto-primary-ink underline underline-offset-4">
                  Try again
                </button>
              </>
            )}
            {profileStatus === 'ready' && (
              <>
                <p className="truncate font-sans text-2xl font-bold text-lto-black">{profile?.full_name ?? 'Name'}</p>
                <p className="text-base text-lto-black">{role}</p>
                <label
                  className={`mt-1 inline-block text-sm font-semibold text-lto-primary-ink underline underline-offset-4 ${
                    photoSaving ? 'cursor-wait opacity-60' : 'cursor-pointer'
                  }`}
                >
                  {photoSaving ? 'Uploading photo…' : profile?.avatar_url ? 'Change photo' : 'Add photo'}
                  <input type="file" accept="image/*" onChange={pickPhoto} disabled={photoSaving} className="sr-only" />
                </label>
              </>
            )}
          </div>
        </section>
        {photoError && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {photoError}
          </p>
        )}

        <div className="mt-8">
          <ProfileRow
            label="Allergens"
            Icon={AlertIcon}
            iconClassName="bg-white text-lto-red-warning"
            badge={allergens.length > 0 ? `${allergens.length} saved` : null}
            onClick={() => setSheetOpen(true)}
          />
        </div>

        <ul className="mt-6 flex flex-col gap-3">
          {MENU.map(({ label, to, Icon }) => (
            <li key={label}>
              <ProfileRow label={label} Icon={Icon} badge={to ? null : 'Soon'} disabled={!to} onClick={() => navigate(to)} />
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setConfirmLogout(true)}
          className="mt-8 flex h-[60px] w-full items-center justify-center gap-3 rounded-[20px] bg-red-600 font-sans text-lg font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-xl active:translate-y-0 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          <LogoutIcon className="h-6 w-6" />
          Log out
        </button>
      </div>

      <AllergenSheet open={sheetOpen} options={options} initial={allergens.map((a) => a.id)} onClose={closeSheet} onSave={handleSave} />
      {cropper.element}
      <LogoutDialog open={confirmLogout} onCancel={() => setConfirmLogout(false)} onConfirm={handleLogout} />
    </CustomerPage>
  )
}

// One profile button: icon, label, an optional pill (allergen count, "Soon")
// and a chevron that slides right on hover. `iconClassName` recolors the
// icon's circle (the allergens flag is red on white).
function ProfileRow({ label, Icon, iconClassName = 'bg-lto-on-primary/15', badge, disabled = false, onClick }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={ROW_BUTTON}>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconClassName}`}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge && <span className="shrink-0 rounded-full bg-lto-on-primary/20 px-2.5 py-0.5 text-xs font-semibold">{badge}</span>}
      {!disabled && <ChevronIcon direction="right" className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />}
    </button>
  )
}

function LogoutIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 8l-4 4 4 4M6 12h10" />
    </svg>
  )
}
