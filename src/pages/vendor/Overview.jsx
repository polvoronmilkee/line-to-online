import { Link } from 'react-router'
import { salesToday } from '../../data/placeholderVendor.js'
import { AlertIcon, BoxIcon, ChartIcon, ClipboardIcon, ClockIcon, PaletteIcon } from '../../components/vendor/Icons.jsx'
import { formatPeso, stockStatus } from '../../components/vendor/stock.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

// Vendor landing page: today's headline numbers and shortcuts to every
// stall management page.
export default function Overview() {
  const { profile, menuItems } = useVendor()
  const lowCount = menuItems.filter((item) => stockStatus(item) === 'low').length
  const soldOutCount = menuItems.filter((item) => stockStatus(item) === 'unavailable').length
  const firstName = profile?.full_name?.split(' ')[0]

  const stats = [
    { label: 'Sales today', value: formatPeso(salesToday.total), to: '/vendor/analytics' },
    { label: 'Active orders', value: salesToday.activeOrders, to: '/vendor/orders' },
    { label: 'Low stock', value: lowCount, to: '/vendor/low-stock', alert: lowCount > 0 },
    { label: 'Not available', value: soldOutCount, to: '/vendor/inventory' },
  ]

  const tools = [
    { to: '/vendor/menu', label: 'Menu', hint: 'Edit items, prices and add-ons', Icon: ClipboardIcon },
    { to: '/vendor/inventory', label: 'Inventory', hint: 'Update stock counts', Icon: BoxIcon },
    { to: '/vendor/low-stock', label: 'Low Stock Alerts', hint: 'Restock items running low', Icon: AlertIcon },
    { to: '/vendor/hours', label: 'Business Hours', hint: 'Opening hours and closures', Icon: ClockIcon },
    { to: '/vendor/stall', label: 'Stall Customization', hint: 'Name, theme and logo', Icon: PaletteIcon },
    { to: '/vendor/analytics', label: 'Analytics', hint: 'Sales, wait times and best sellers', Icon: ChartIcon },
  ]

  return (
    <VendorPage title={firstName ? `Hi, ${firstName}!` : 'Overview'}>
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {stats.map(({ label, value, to, alert }) => (
          <Link
            key={label}
            to={to}
            className={`rounded-2xl border-[1.5px] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              alert ? 'border-lto-orange' : 'border-neutral-200'
            }`}
          >
            <span className="block text-xs font-semibold tracking-wide text-neutral-500 uppercase">{label}</span>
            <span className={`mt-1 flex items-center gap-2 text-2xl font-bold lg:text-3xl ${alert ? 'text-lto-orange' : 'text-lto-black'}`}>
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
                className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lto-peach text-lto-orange">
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
