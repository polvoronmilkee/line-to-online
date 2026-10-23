import { useState } from 'react'
import { Link } from 'react-router'
import LogoutDialog from '../LogoutDialog.jsx'
import { CountBadge } from './BottomNav.jsx'
import { useCart } from './cartContext.js'
import { useNotifications } from '../notificationsContext.js'
import { BellIcon, MenuIcon, PinIcon } from './Icons.jsx'
import { navItems } from './navItems.jsx'

// Location picker, notifications and menu, on the primary header panel.
// On desktop it also carries the main navigation.
export default function HomeHeader({
  department,
  building,
  active = 'home',
  onPickLocation,
  onOpenNotifications,
  onNavigate,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const cartCount = useCart().count
  const { unread } = useNotifications()

  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onPickLocation}
        className="-ml-1 flex min-w-0 items-center gap-2 rounded-xl px-1 py-1 text-left text-lto-on-primary hover:bg-lto-on-primary/10"
      >
        <PinIcon className="h-8 w-8 shrink-0 lg:h-9 lg:w-9" />
        <span className="min-w-0">
          {/* <span className="block truncate text-lg leading-tight font-bold tracking-wide lg:text-xl">{department}</span> */}
          <span className="block truncate text-lg leading-tight font-bold tracking-wide lg:text-xl">UY</span>
          <span className="block truncate text-xs leading-tight text-lto-on-primary/90 lg:text-sm">{building}</span>
        </span>
      </button>

      <nav className="hidden lg:block">
        <ul className="flex items-center gap-1 text-lto-on-primary">
          {navItems.map(({ id, label, Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={active === id ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium hover:bg-lto-on-primary/10 ${
                  active === id ? 'bg-lto-on-primary/20' : ''
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {id === 'cart' && cartCount > 0 && <CountBadge count={cartCount} className="-top-2.5 -right-3" />}
                </span>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="relative flex shrink-0 items-center gap-1 text-lto-on-primary">
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
          className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-lto-on-primary/10"
        >
          <BellIcon className="h-7 w-7" />
          {unread > 0 && <CountBadge count={unread} label="unread" className="top-0.5 right-0.5" />}
        </button>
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
            <div className="absolute top-12 right-0 z-30 w-40 overflow-hidden rounded-xl bg-lto-surface py-1 text-sm text-lto-black shadow-lg">
              <Link to="/orders" className="block w-full px-4 py-2.5 text-left hover:bg-lto-primary-soft">
                My orders
              </Link>
              <Link to="/theme" className="block w-full px-4 py-2.5 text-left hover:bg-lto-primary-soft">
                Theme
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setConfirmLogout(true)
                }}
                className="block w-full px-4 py-2.5 text-left hover:bg-lto-primary-soft"
              >
                Log Out
              </button>
            </div>
          </>
        )}
      </div>
      <LogoutDialog open={confirmLogout} onCancel={() => setConfirmLogout(false)} onConfirm={onLogout} />
    </div>
  )
}
