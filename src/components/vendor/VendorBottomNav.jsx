import { Link, useLocation } from 'react-router'
import { activeNavId, navItems } from './navItems.jsx'

// Phone-only bottom bar; on desktop the same items live in the header.
export default function VendorBottomNav() {
  const active = activeNavId(useLocation().pathname)

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-lto-cream via-lto-cream/80 to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
      <ul className="pointer-events-auto mx-auto flex max-w-md items-center justify-around rounded-3xl bg-lto-primary px-2 py-3 text-lto-on-primary shadow-lg">
        {navItems.map(({ id, label, to, Icon }) => (
          <li key={id}>
            <Link
              to={to}
              aria-current={active === id ? 'page' : undefined}
              className={`flex w-16 flex-col items-center gap-1 rounded-xl py-1 hover:bg-lto-on-primary/10 ${
                active === id ? 'bg-lto-on-primary/20' : ''
              }`}
            >
              <Icon className="h-7 w-7" />
              <span className="text-[0.6rem]">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
