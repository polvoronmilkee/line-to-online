import { useState } from 'react'
import { Link } from 'react-router'
import { AlertIcon, BoxIcon, ChartIcon, ClipboardIcon, ClockIcon, PaletteIcon } from '../../components/vendor/Icons.jsx'
import { stockStatus } from '../../components/vendor/stock.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

// Vendor landing page: the stall's open switch, menu headline numbers and
// shortcuts to every stall management page.
export default function Overview() {
  const { profile, menuItems } = useVendor()
  const lowCount = menuItems.filter((item) => stockStatus(item) === 'low').length
  const soldOutCount = menuItems.filter((item) => stockStatus(item) === 'unavailable').length
  const firstName = profile?.full_name?.split(' ')[0]

  const stats = [
    { label: 'Menu items', value: menuItems.length, to: '/vendor/menu' },
    { label: 'Low stock', value: lowCount, to: '/vendor/low-stock', alert: lowCount > 0 },
    { label: 'Not available', value: soldOutCount, to: '/vendor/inventory' },
  ]

  const tools = [
    { to: '/vendor/menu', label: 'Menu', hint: 'Edit items, prices and add-ons', Icon: ClipboardIcon },
    { to: '/vendor/inventory', label: 'Inventory', hint: 'Update stock counts', Icon: BoxIcon },
    { to: '/vendor/low-stock', label: 'Low Stock Alerts', hint: 'Restock items running low', Icon: AlertIcon },
    { to: '/vendor/hours', label: 'Business Hours', hint: 'Opening hours and closures', Icon: ClockIcon },
    { to: '/vendor/stall', label: 'Stall Customization', hint: 'Name, theme and logo', Icon: PaletteIcon },
    { to: '/vendor/analytics', label: 'Analytics', hint: 'Menu and stock insights', Icon: ChartIcon },
  ]

  return (
    <VendorPage title={firstName ? `Hi, ${firstName}!` : 'Overview'} back={false}>
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        <OpenSwitch />
        {stats.map(({ label, value, to, alert }) => (
          <Link
            key={label}
            to={to}
            className={`rounded-2xl border-[1.5px] bg-lto-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              alert ? 'border-lto-red-warning' : 'border-neutral-200'
            }`}
          >
            <span className="block text-xs font-semibold tracking-wide text-neutral-500 uppercase">{label}</span>
            <span className={`mt-1 flex items-center gap-2 text-2xl font-bold lg:text-3xl ${alert ? 'text-lto-red-warning' : 'text-lto-black'}`}>
              {alert && <AlertIcon className="h-6 w-6" />}
              {value}
            </span>
          </Link>
        ))}
      </section>

      <section className="mt-8 lg:mt-12">
        <h2 className="mb-3 font-sans text-sm font-semibold tracking-normal text-neutral-600 lg:text-lg">manage your stall</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {tools.map(({ to, label, hint, Icon }) => (
            <li key={to}>
              <Link
                to={to}
                className="flex items-center gap-4 rounded-2xl bg-lto-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lto-primary-soft text-lto-primary-ink">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-lto-black">{label}</span>
                  <span className="block text-xs text-neutral-500">{hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </VendorPage>
  )
}

// Manual open/closed switch, saved to the stall right away.
function OpenSwitch() {
  const { stall, saveStall } = useVendor()
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  async function toggle() {
    setSaving(true)
    setFailed(false)
    try {
      await saveStall({ isOpen: !stall.isOpen })
    } catch (error) {
      console.error(error)
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-neutral-200 bg-lto-surface p-4 shadow-sm">
      <span>
        <span className="block text-xs font-semibold tracking-wide text-neutral-500 uppercase">Stall status</span>
        <span className={`mt-1 block text-2xl font-bold lg:text-3xl ${stall.isOpen ? 'text-green-700' : 'text-neutral-500'}`}>
          {stall.isOpen ? 'Open' : 'Closed'}
        </span>
        {failed && <span className="block text-xs text-red-700">Couldn't update. Try again.</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={stall.isOpen}
        aria-label="Stall open for orders"
        onClick={toggle}
        disabled={saving}
        className={`flex h-8 w-14 shrink-0 items-center rounded-full p-0.5 transition-colors disabled:opacity-60 ${
          stall.isOpen ? 'justify-end bg-[#15803d]' : 'justify-start bg-neutral-400'
        }`}
      >
        <span className="h-7 w-7 rounded-full bg-white" />
      </button>
    </div>
  )
}
