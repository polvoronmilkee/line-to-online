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
      <div className="mx-auto w-full max-w-2xl px-4 pb-40 sm:px-5 lg:pb-16">
        <h1 className="mt-4 flex min-w-0 items-center gap-3 text-3xl leading-none break-words text-lto-primary-ink uppercase sm:gap-4 sm:text-5xl">
          <BellIcon className="h-10 w-10 shrink-0 sm:h-14 sm:w-14" />
          Notification
        </h1>
        <div className="mt-4 sm:mt-6">
          <NotificationList />
        </div>
      </div>
      <BottomNav active="" onNavigate={goToTab} />
    </PlainPage>
  )
}
