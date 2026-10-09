import { navItems } from './navItems.jsx'

// Phone-only bottom bar; on desktop the same items live in the header.
export default function BottomNav({ active = 'home', onNavigate }) {
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-lto-cream via-lto-cream/80 to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
      <ul className="pointer-events-auto mx-auto flex max-w-md items-center justify-around rounded-3xl bg-lto-orange px-2 py-3 text-white shadow-lg">
        {navItems.map(({ id, label, Icon }) => {
          const isHome = id === 'home'
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onNavigate(id)}
                aria-label={label}
                aria-current={active === id ? 'page' : undefined}
                className="flex w-16 flex-col items-center gap-1 rounded-xl py-1 hover:bg-white/10"
              >
                <Icon className={isHome ? 'h-12 w-12' : 'h-8 w-8'} />
                {!isHome && <span className="text-[0.6rem]">{label}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
