import { useCart } from './cartContext.js'
import { navItems } from './navItems.jsx'

// Phone-only bottom bar; on desktop the same items live in the header.
export default function BottomNav({ active = 'home', onNavigate }) {
  const { count } = useCart()
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-lto-cream via-lto-cream/80 to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
      <ul className="pointer-events-auto mx-auto flex max-w-md items-center justify-around rounded-3xl bg-lto-primary px-2 py-3 text-lto-on-primary shadow-lg">
        {navItems.map(({ id, label, Icon }) => {
          const isHome = id === 'home'
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onNavigate(id)}
                aria-label={label}
                aria-current={active === id ? 'page' : undefined}
                className="relative flex w-16 flex-col items-center gap-1 rounded-xl py-1 hover:bg-lto-on-primary/10"
              >
                <Icon className={isHome ? 'h-12 w-12' : 'h-8 w-8'} />
                {id === 'cart' && count > 0 && <CountBadge count={count} />}
                {!isHome && <span className="text-[0.6rem]">{label}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

// A small count on an icon: items in the cart, unread notifications.
export function CountBadge({ count, label = 'in cart', className = 'top-0 right-2' }) {
  return (
    <span
      aria-label={`${count} ${label}`}
      className={`absolute flex h-5 min-w-5 items-center justify-center rounded-full bg-lto-navy px-1 text-[0.65rem] font-bold text-white ${className}`}
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}
