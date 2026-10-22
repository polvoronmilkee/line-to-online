import { useState } from 'react'
import { Link } from 'react-router'
import { ChartIcon } from '../../components/vendor/Icons.jsx'
import ItemThumb from '../../components/vendor/ItemThumb.jsx'
import { categoryName, formatPeso, statusLabels, stockStatus } from '../../components/vendor/stock.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

// Menu and stock insights from the stall's live menu items. Sales, wait
// times and best sellers need recorded orders, which the database doesn't
// have yet.
export default function Analytics() {
  const { menuItems, categories } = useVendor()
  const counts = { available: 0, low: 0, unavailable: 0 }
  for (const item of menuItems) counts[stockStatus(item)] += 1

  const averagePrice = menuItems.length ? menuItems.reduce((sum, item) => sum + item.price, 0) / menuItems.length : 0
  const stockValue = menuItems.reduce((sum, item) => sum + item.price * item.stock, 0)

  // Units in stock per category, largest first.
  const byCategory = Object.values(
    menuItems.reduce((totals, item) => {
      const name = categoryName(categories, item.categoryId)
      totals[name] ??= { name, units: 0, items: 0 }
      totals[name].units += item.stock
      totals[name].items += 1
      return totals
    }, {})
  ).toSorted((a, b) => b.units - a.units)

  // Items closest to running out, relative to their own alert level.
  const restock = menuItems
    .filter((item) => stockStatus(item) !== 'available')
    .toSorted((a, b) => a.stock - a.lowStockThreshold - (b.stock - b.lowStockThreshold))
    .slice(0, 6)

  if (menuItems.length === 0) {
    return (
      <VendorPage title="Analytics">
        <p className="rounded-2xl border-[1.5px] border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">
          Add items to your menu to see insights here.{' '}
          <Link to="/vendor/menu/new" className="font-semibold text-lto-primary-ink underline">
            Add an item
          </Link>
        </p>
      </VendorPage>
    )
  }

  return (
    <VendorPage title="Analytics">
      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
        <section className="grid grid-cols-2 gap-3 lg:col-span-3 lg:grid-cols-4 lg:gap-5">
          <Stat label="Menu items" value={menuItems.length} />
          <Stat label="Average price" value={formatPeso(Math.round(averagePrice * 100) / 100)} />
          <Stat label="Units in stock" value={menuItems.reduce((sum, item) => sum + item.stock, 0)} />
          <Stat label="Stock value" value={formatPeso(Math.round(stockValue))} />
        </section>

        <Card className="lg:col-span-2">
          <CardTitle>Stock by Category</CardTitle>
          <CategoryChart rows={byCategory} />
        </Card>

        <Card>
          <CardTitle>Availability</CardTitle>
          <StatusSplit counts={counts} />
        </Card>

        <Card className="lg:col-span-3">
          <CardTitle>Needs Restocking</CardTitle>
          {restock.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-500">Every item is above its low stock alert.</p>
          ) : (
            <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {restock.map((item) => {
                const status = stockStatus(item)
                return (
                  <li key={item.id}>
                    <Link to={`/vendor/menu/${item.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-lto-primary-soft">
                      <ItemThumb item={item} className="h-14 w-14" />
                      <span className="min-w-0">
                        <span className="block truncate font-bold text-lto-black">{item.name}</span>
                        <span className="text-sm text-neutral-500">
                          {item.stock} left · alert at {item.lowStockThreshold}
                        </span>
                        <span className={`block text-[0.65rem] font-bold uppercase ${status === 'low' ? 'text-lto-red-warning' : 'text-red-600'}`}>
                          {statusLabels[status]}
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          )}
        </Card>

        <p className="flex items-center gap-3 rounded-2xl bg-lto-surface p-4 text-sm text-neutral-500 shadow-sm lg:col-span-3">
          <ChartIcon className="h-6 w-6 shrink-0 text-lto-primary-ink" />
          Sales, wait times and best sellers will show here once customer orders are recorded.
        </p>
      </div>
    </VendorPage>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border-[1.5px] border-neutral-200 bg-lto-surface p-4 shadow-sm">
      <span className="block text-xs font-semibold tracking-wide text-neutral-500 uppercase">{label}</span>
      <span className="mt-1 block text-2xl font-bold text-lto-black lg:text-3xl">{value}</span>
    </div>
  )
}

function Card({ className = '', children }) {
  return <section className={`rounded-2xl border-[1.5px] border-neutral-400 bg-lto-surface p-4 shadow-sm sm:p-5 ${className}`}>{children}</section>
}

function CardTitle({ children }) {
  return <h2 className="font-sans text-lg font-bold tracking-wider text-lto-black uppercase">{children}</h2>
}

// Horizontal bars of units in stock per category. Hovering or focusing a
// bar shows how many items it covers.
function CategoryChart({ rows }) {
  const [hovered, setHovered] = useState(null)
  const max = Math.max(1, ...rows.map((row) => row.units))

  return (
    <figure className="mt-4">
      <ul className="grid gap-2.5">
        {rows.map((row) => (
          <li key={row.name} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm sm:grid-cols-[9rem_1fr_3rem]">
            <span className="truncate text-neutral-600">{row.name}</span>
            <button
              type="button"
              onMouseEnter={() => setHovered(row.name)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(row.name)}
              onBlur={() => setHovered(null)}
              aria-label={`${row.name}: ${row.units} units across ${row.items} items`}
              className="relative h-5 rounded bg-neutral-100 focus:outline-none"
            >
              <span
                className={`absolute inset-y-0 left-0 rounded ${hovered === null || hovered === row.name ? 'bg-lto-primary-line' : 'bg-lto-primary-line/40'}`}
                style={{ width: `${(row.units / max) * 100}%` }}
              />
              {hovered === row.name && (
                <span className="pointer-events-none absolute -top-8 left-0 z-10 rounded-lg bg-lto-black px-2 py-1 text-xs whitespace-nowrap text-lto-cream shadow">
                  {row.items} {row.items === 1 ? 'item' : 'items'}
                </span>
              )}
            </button>
            <span className="text-right font-semibold text-lto-black">{row.units}</span>
          </li>
        ))}
      </ul>
      <figcaption className="sr-only">Units in stock per category</figcaption>
    </figure>
  )
}

// Items split by stock status, as one stacked bar.
function StatusSplit({ counts }) {
  const total = counts.available + counts.low + counts.unavailable
  const segments = [
    { label: statusLabels.available, value: counts.available, color: 'bg-lto-navy' },
    { label: statusLabels.low, value: counts.low, color: 'bg-lto-red-warning' },
    { label: statusLabels.unavailable, value: counts.unavailable, color: 'bg-neutral-400' },
  ]

  return (
    <div className="mt-4">
      <p className="text-3xl font-semibold text-neutral-600">
        {counts.available + counts.low} <span className="text-base font-normal">of {total} orderable</span>
      </p>
      <div className="mt-3 flex h-4 gap-0.5 overflow-hidden rounded">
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
