import CustomerPage from '../components/customer/CustomerPage.jsx'
import NotificationList from '../components/NotificationList.jsx'

export default function Notifications() {
  return (
    <CustomerPage active="home">
      <h1 className="mt-6 mb-4 text-3xl text-lto-orange lg:mt-10 lg:text-4xl">Notifications</h1>
      <NotificationList />
    </CustomerPage>
  )
}
