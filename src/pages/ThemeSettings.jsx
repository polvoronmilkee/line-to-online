import PlainPage from '../components/customer/PlainPage.jsx'
import ThemePicker from '../components/ThemePicker.jsx'

// The customer's "Theme Customization" page, as in the client's screen.
export default function ThemeSettings() {
  return (
    <PlainPage title="Theme Customization" active="profile" nav>
      <div className="mx-auto w-full max-w-2xl px-5 pt-8 pb-40 lg:pb-16">
        <ThemePicker />
      </div>
    </PlainPage>
  )
}
