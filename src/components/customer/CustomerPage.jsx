import { useNavigate } from 'react-router'
import { signOut } from '../../services/authService.js'
import BackButton from '../BackButton.jsx'
import BottomNav from './BottomNav.jsx'
import CustomerHeader, { container } from './CustomerHeader.jsx'
import { useCustomerNav } from './useCustomerNav.js'

// Frame for the customer pages: primary header, content, and the phone
// bottom bar. `header` goes under the header row (like the home carousel).
// `back` adds the chevron back button just below the header; every page but
// the home page has it.
export default function CustomerPage({ active = 'home', header, back = false, backTo, children }) {
  const goToTab = useCustomerNav()
  return (
    <div className="min-h-dvh bg-lto-cream pb-36 lg:pb-16">
      <CustomerTopBar active={active} back={back} backTo={backTo}>
        {header}
      </CustomerTopBar>

      <main className={container}>{children}</main>

      <BottomNav active={active} onNavigate={goToTab} />
    </div>
  )
}

// The header on its own, for pages with their own layout below it (food
// details, checkout, and the other PlainPage screens). With `back`, the back
// button sits just below it, lined up with the page's content width
// (`width`, the full page width by default).
export function CustomerTopBar({ active = '', back = false, backTo, width = container, children }) {
  const navigate = useNavigate()
  const goToTab = useCustomerNav()

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <CustomerHeader
        department="Department"
        building="Building"
        active={active}
        onPickLocation={() => {}} // TODO: department & building picker
        onOpenNotifications={() => navigate('/notifications')}
        onNavigate={goToTab}
        onLogout={handleLogout}
      >
        {children}
      </CustomerHeader>
      {back && (
        <div className={`${width} mt-3`}>
          <BackButton to={backTo} />
        </div>
      )}
    </>
  )
}

// Loading, error and empty messages shared by the customer pages.
export function PageMessage({ children, onRetry }) {
  return (
    <div className="mt-12 flex flex-col items-center gap-3 text-center text-sm text-neutral-600 lg:text-base">
      <p>{children}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-xl bg-lto-primary px-5 py-2.5 text-sm font-semibold text-lto-on-primary"
        >
          Try again
        </button>
      )}
    </div>
  )
}

export function SectionTitle({ children, action }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3 lg:mb-3">
      <h2 className="font-sans text-sm font-semibold tracking-normal text-neutral-600 lg:text-lg">{children}</h2>
      {action}
    </div>
  )
}
