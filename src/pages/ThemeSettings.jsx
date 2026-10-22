import BottomNav from '../components/customer/BottomNav.jsx'
import PlainPage from '../components/customer/PlainPage.jsx'
import { useCustomerNav } from '../components/customer/useCustomerNav.js'
import ThemePicker from '../components/ThemePicker.jsx'

// The customer's "Theme Customization" page, as in the client's screen.
export default function ThemeSettings() {
  const goToTab = useCustomerNav()
  return (
    <PlainPage title="Theme Customization">
      <div className="px-5 pt-8 pb-40">
        <ThemePicker />
      </div>
      <BottomNav active="" onNavigate={goToTab} />
    </PlainPage>
  )
}
