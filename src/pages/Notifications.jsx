import BottomNav from '../components/customer/BottomNav.jsx'
import { BellIcon } from '../components/customer/Icons.jsx'
import PlainPage from '../components/customer/PlainPage.jsx'
import { useCustomerNav } from '../components/customer/useCustomerNav.js'
import NotificationList from '../components/NotificationList.jsx'

// The customer's notifications, as in the client's screen: back arrow,
// bell title, the list and the bottom bar.
export default function Notifications() {
  const goToTab = useCustomerNav()
  return (
    <PlainPage>
      <div className="mx-auto w-full max-w-2xl px-5 pb-40">
        <h1 className="mt-4 flex items-center gap-4 text-5xl text-lto-primary-ink uppercase">
          <BellIcon className="h-14 w-14 shrink-0" />
          Notification
        </h1>
        <div className="mt-6">
          <NotificationList />
        </div>
      </div>
      <BottomNav active="" onNavigate={goToTab} />
    </PlainPage>
  )
}
