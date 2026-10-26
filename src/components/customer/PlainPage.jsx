import BackButton from '../BackButton.jsx'
import BottomNav from './BottomNav.jsx'
import { CustomerTopBar } from './CustomerPage.jsx'
import { useCustomerNav } from './useCustomerNav.js'

// Customer page with a big title, as in the client's cart, payment and
// waiting screens: the shared header, then a back arrow, a big title and the
// content. `nav` adds the phone bottom bar; pages with their own bottom bar
// (checkout's place-order button) leave it off.
export default function PlainPage({ title, backTo, action, active = '', nav = false, children }) {
  const goToTab = useCustomerNav()
  return (
    <div className="min-h-dvh bg-lto-cream">
      <CustomerTopBar active={active} />
      <div className="mx-auto mt-3 w-full max-w-2xl px-5">
        <div className="flex h-14 items-center justify-between">
          <BackButton to={backTo} />
          {action}
        </div>
        {title && <h1 className="mt-4 text-4xl leading-[1.05] text-lto-primary-ink uppercase sm:text-5xl">{title}</h1>}
      </div>
      {children}
      {nav && <BottomNav active={active} onNavigate={goToTab} />}
    </div>
  )
}
