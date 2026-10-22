import { useNavigate } from 'react-router'
import { signOut } from '../../services/authService.js'
import BottomNav from './BottomNav.jsx'
import CustomerHeader, { container } from './CustomerHeader.jsx'
import { useCustomerNav } from './useCustomerNav.js'

// Frame for the customer pages: primary header, content, and the phone
// bottom bar. `header` goes under the header row (like the home carousel).
export default function CustomerPage({ active = 'home', header, children }) {
  const navigate = useNavigate()
  const goToTab = useCustomerNav()

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-lto-cream pb-36 lg:pb-16">
      <CustomerHeader
        department="Department"
        building="Building"
        active={active}
        onPickLocation={() => {}} // TODO: department & building picker
        onOpenNotifications={() => navigate('/notifications')}
        onNavigate={goToTab}
        onLogout={handleLogout}
      >
        {header}
      </CustomerHeader>

      <main className={container}>{children}</main>

      <BottomNav active={active} onNavigate={goToTab} />
    </div>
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
