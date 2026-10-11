import { useState } from 'react'
import { Link } from 'react-router'
import { salesToday } from '../../data/placeholderVendor.js'
import { ClockIcon, TrendUpIcon } from '../../components/vendor/Icons.jsx'
import ItemThumb from '../../components/vendor/ItemThumb.jsx'
import { formatPeso } from '../../components/vendor/stock.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

// Today's sales, wait time, order volume and best sellers. Placeholder
// numbers until orders are recorded in Supabase.
export default function Analytics() {
  const { menuItems } = useVendor()
  const sales = salesToday

  return (
    <VendorPage title="Sale Dashboard and Analytics">
      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
        <Card className="lg:col-span-2 lg:row-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>Real-Time Sales</CardTitle>
              <p className="mt-1 text-3xl font-semibold text-neutral-600 sm:text-4xl">
                {formatPeso(sales.total)}
                <span className="sr-only"> today</span>
              </p>
            </div>
            <p className="flex items-center gap-1.5 text-green-700">
              <TrendUpIcon className="h-7 w-7" />
              <span className="leading-tight">
                <span className="block text-2xl font-bold">+{sales.changePercent}%</span>
                <span className="block text-xs">vs. last hour</span>
              </span>
            </p>
          </div>
          <SalesChart byHour={sales.byHour} />
        </Card>

        <Card>
          <CardTitle>Wait Times</CardTitle>
          <div className="mt-1 flex items-center justify-between gap-4">
            <div>
              <p className="text-3xl font-semibold text-neutral-600">{sales.waitMinutes} Minutes</p>
              <WaitStatus minutes={sales.waitMinutes} target={sales.waitTargetMinutes} />
            </div>
            <WaitMeter minutes={sales.waitMinutes} target={sales.waitTargetMinutes} />
          </div>
        </Card>

        <Card>
          <CardTitle>Order Volume</CardTitle>
          <p className="mt-1 text-3xl font-semibold text-neutral-600">{sales.activeOrders} Orders</p>
          <p className="text-xs text-neutral-500">Active right now</p>
          <OrderSplit active={sales.activeOrders} completed={sales.completedOrders} />
        </Card>

        <Card className="lg:col-span-3">
          <CardTitle>Best Selling</CardTitle>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {sales.bestSellers.map(({ itemId, units }, index) => {
              const item = menuItems.find((candidate) => candidate.id === itemId)
              if (!item) return null
              return (
                <li key={itemId}>
                  <Link to={`/vendor/menu/${item.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-lto-peach">
                    <span className="w-5 text-center text-sm font-bold text-neutral-400">{index + 1}</span>
                    <ItemThumb item={item} className="h-14 w-14" />
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-lto-black">{item.name}</span>
                      <span className="text-sm text-neutral-500">{units} units</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </Card>
      </div>
    </VendorPage>
  )
}

function Card({ className = '', children }) {
  return <section className={`rounded-2xl border-[1.5px] border-neutral-400 bg-white p-4 shadow-sm sm:p-5 ${className}`}>{children}</section>
}

function CardTitle({ children }) {
  return <h2 className="font-sans text-lg font-bold tracking-wider text-lto-black uppercase">{children}</h2>
}

// Single-series column chart of sales per hour. Hovering or focusing a
// column shows its exact amount.
function SalesChart({ byHour }) {
  const [hovered, setHovered] = useState(null)
  const step = 10000
  const max = Math.ceil(Math.max(...byHour.map((entry) => entry.amount)) / step) * step
  const ticks = Array.from({ length: max / step + 1 }, (_, index) => index * step)

  return (
    <figure className="mt-4">
      <div className="flex gap-2">
        {/* Y axis */}
        <div className="relative w-10 shrink-0 text-right text-[0.65rem] text-neutral-500">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(tick / max) * 100}%` }}>
              ₱{tick / 1000}K
            </span>
          ))}
        </div>

        <div className="relative h-48 flex-1 sm:h-56 lg:h-72">
          {ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 border-t border-neutral-200" style={{ bottom: `${(tick / max) * 100}%` }} />
          ))}
          <ul className="absolute inset-0 flex items-end gap-0.5 sm:gap-1">
            {byHour.map((entry, index) => (
              <li key={entry.hour} className="relative flex h-full flex-1 items-end justify-center">
                <button
                  type="button"
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  aria-label={`${entry.hour}: ${formatPeso(entry.amount)}`}
                  className="flex h-full w-full items-end justify-center focus:outline-none"
                >
                  <span
                    className={`w-full max-w-10 rounded-t ${hovered === null || hovered === index ? 'bg-lto-orange' : 'bg-lto-orange/40'}`}
                    style={{ height: `${(entry.amount / max) * 100}%` }}
                  />
                </button>
                {hovered === index && (
                  <span
                    className="pointer-events-none absolute z-10 -translate-y-full rounded-lg bg-lto-black px-2 py-1 text-xs whitespace-nowrap text-white shadow"
                    style={{ bottom: `calc(${(entry.amount / max) * 100}% + 0.5rem)` }}
                  >
                    {entry.hour} · {formatPeso(entry.amount)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* X axis */}
      <div className="mt-1.5 ml-12 flex gap-0.5 sm:gap-1">
        {byHour.map((entry, index) => (
          <span key={entry.hour} className={`flex-1 text-center text-[0.6rem] text-neutral-500 sm:text-xs ${index % 2 ? 'max-sm:invisible' : ''}`}>
            {entry.hour}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">Sales per hour today</figcaption>
    </figure>
  )
}

function WaitStatus({ minutes, target }) {
  const ok = minutes <= target
  return (
    <p className={`mt-0.5 flex items-center gap-1 text-xs font-semibold ${ok ? 'text-green-700' : 'text-red-600'}`}>
      <ClockIcon className="h-3.5 w-3.5" />
      {ok ? 'Under control' : `Above the ${target}-minute target`}
    </p>
  )
}

// Half-circle meter. The scale runs to twice the target, so the target
// sits at the top of the arc.
function WaitMeter({ minutes, target }) {
  const fraction = Math.min(minutes / (target * 2), 1)
  const radius = 40
  const length = Math.PI * radius
  const angle = Math.PI * (1 - fraction)
  const needle = { x: 50 + Math.cos(angle) * (radius - 10), y: 50 - Math.sin(angle) * (radius - 10) }

  return (
    <svg viewBox="0 0 100 58" className="w-28 shrink-0 sm:w-32" aria-hidden="true">
      <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="#e5e5e5" strokeWidth="12" />
      <path
        d="M10 50 A40 40 0 0 1 90 50"
        fill="none"
        stroke="var(--color-lto-orange)"
        strokeWidth="12"
        strokeDasharray={`${fraction * length} ${length}`}
      />
      <line x1="50" y1="50" x2={needle.x} y2={needle.y} stroke="var(--color-lto-black)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="50" r="5" fill="var(--color-lto-orange)" />
    </svg>
  )
}

// Today's orders split into active and completed, as one stacked bar.
function OrderSplit({ active, completed }) {
  const total = active + completed
  const segments = [
    { label: 'Active', value: active, color: 'bg-lto-orange' },
    { label: 'Completed', value: completed, color: 'bg-lto-navy' },
  ]

  return (
    <div className="mt-4">
      <div className="flex h-4 gap-0.5 overflow-hidden rounded">
        {segments.map(({ label, value, color }) => (
          <span key={label} title={`${label}: ${value}`} className={color} style={{ width: `${(value / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600">
        {segments.map(({ label, value, color }) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm ${color}`} />
            {label} <span className="font-semibold text-lto-black">{value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
