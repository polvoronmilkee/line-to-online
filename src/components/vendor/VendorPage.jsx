import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { themedLogos } from '../../assets/logos/themedLogos.js'
import { usePalette } from '../../hooks/usePalette.js'
import { CountBadge } from '../customer/BottomNav.jsx'
import { BellIcon } from '../customer/Icons.jsx'
import { useNotifications } from '../notificationsContext.js'
import { MenuIcon } from './Icons.jsx'
import { activeNavId, navItems } from './navItems.jsx'
import { useVendor } from '../../hooks/useVendor.js'
import BackButton from '../BackButton.jsx'
import LogoutDialog from '../LogoutDialog.jsx'

// Shared width and side padding, so the header and content line up.
export const container = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10'

// Frame for a vendor page: the primary header with the app bar and the
// page's title, then the back button and the page content. `actions` sits
// beside the title. Every page but the overview has the back button (the
// overview passes back={false}); it goes to `backTo` when given.
export default function VendorPage({ title, actions, back = true, backTo, children }) {
  return (
    <>
      <header className="rounded-b-3xl bg-lto-primary pt-[max(1rem,env(safe-area-inset-top))] shadow-md lg:rounded-b-[2.5rem]">
        <div className={`${container} pt-3 pb-6 lg:pt-5 lg:pb-8`}>
          <AppBar />
          <div className="mt-6 flex items-end justify-between gap-4 lg:mt-10">
            <h1 className="text-4xl leading-[0.9] text-lto-on-primary uppercase sm:text-5xl lg:text-6xl">{title}</h1>
            {actions}
          </div>
        </div>
      </header>
      <main className={`${container} ${back ? 'mt-3' : 'mt-6 lg:mt-10'}`}>
        {back && (
          <div className="mb-3 lg:mb-5">
            <BackButton to={backTo} fallback="/vendor" />
          </div>
        )}
        {children}
      </main>
    </>
  )
}

function AppBar() {
  const { stall, logout } = useVendor()
  const active = activeNavId(useLocation().pathname)
  const palette = usePalette()
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const { unread } = useNotifications()

  return (
    <div className="flex items-center justify-between gap-3">
      <Link to="/vendor" className="flex min-w-0 items-center gap-3 rounded-xl text-lto-on-primary">
        <img src={themedLogos[palette]} alt="" className="h-10 w-10 shrink-0 rounded-xl bg-white object-contain p-1 lg:h-11 lg:w-11" />
        <span className="min-w-0">
          <span className="block truncate text-lg leading-tight font-bold tracking-wide lg:text-xl">Line To Online</span>
          <span className="block truncate text-xs leading-tight text-lto-on-primary/90 lg:text-sm">{stall.name}</span>
        </span>
      </Link>

      <nav className="hidden lg:block">
        <ul className="flex items-center gap-1 text-lto-on-primary">
          {navItems.map(({ id, label, to, Icon }) => (
            <li key={id}>
              <Link
                to={to}
                aria-current={active === id ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium hover:bg-lto-on-primary/10 ${
                  active === id ? 'bg-lto-on-primary/20' : ''
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="relative flex shrink-0 items-center gap-1 text-lto-on-primary">
        <Link
          to="/vendor/notifications"
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
          className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-lto-on-primary/10"
        >
          <BellIcon className="h-7 w-7" />
          {unread > 0 && <CountBadge count={unread} label="unread" className="top-0.5 right-0.5" />}
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Menu"
          aria-expanded={menuOpen}
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-lto-on-primary/10"
        >
          <MenuIcon className="h-8 w-8" />
        </button>

        {menuOpen && (
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-20 cursor-default"
            />
            <div className="absolute top-12 right-0 z-30 w-52 overflow-hidden rounded-xl bg-lto-surface py-1 text-sm text-lto-black shadow-lg">
              {[
                ['/vendor/stall', 'Stall Customization'],
                ['/vendor/hours', 'Business Hours'],
                ['/vendor/inventory', 'Inventory'],
                ['/vendor/theme', 'Theme'],
              ].map(([to, label]) => (
                <Link key={to} to={to} className="block px-4 py-2.5 hover:bg-lto-primary-soft">
                  {label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setConfirmLogout(true)
                }}
                className="block w-full border-t border-neutral-100 px-4 py-2.5 text-left hover:bg-lto-primary-soft"
              >
                Log Out
              </button>
            </div>
          </>
        )}
      </div>
      <LogoutDialog
        open={confirmLogout}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={logout}
        message="You’ll need to log in again to manage your stall and orders."
      />
    </div>
  )
}
