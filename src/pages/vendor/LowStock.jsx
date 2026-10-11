import { useState } from 'react'
import { Link } from 'react-router'
import { AlertIcon } from '../../components/vendor/Icons.jsx'
import ItemFilters from '../../components/vendor/ItemFilters.jsx'
import StockCard from '../../components/vendor/StockCard.jsx'
import { filterItems, stockStatus } from '../../components/vendor/stock.js'
import { useStockDrafts } from '../../components/vendor/useStockDrafts.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

// Low stock items first, then sold out ones, then the rest.
const urgency = { low: 0, unavailable: 1, available: 2 }

// Items running low or sold out. "Restock now" refills a low item to its
// maximum stock.
export default function LowStock() {
  const { menuItems } = useVendor()
  const { stockOf, setStock, commit } = useStockDrafts()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(null)

  const items = filterItems(menuItems, { query, category }).toSorted(
    (a, b) => urgency[stockStatus(a)] - urgency[stockStatus(b)]
  )
  const urgentCount = menuItems.filter((item) => stockStatus(item) === 'low').length

  return (
    <VendorPage title="Low Stock Alerts">
      <ItemFilters query={query} onQueryChange={setQuery} category={category} onCategoryChange={setCategory} />

      {urgentCount > 0 ? (
        <p
          role="alert"
          className="mt-5 flex items-center gap-3 rounded-full bg-lto-orange px-5 py-2.5 font-bold tracking-wide text-white uppercase shadow-md lg:mt-8 lg:inline-flex lg:pr-10"
        >
          <AlertIcon className="h-7 w-7 shrink-0" />
          Urgent stock alert: {urgentCount} {urgentCount === 1 ? 'item' : 'items'} running low
        </p>
      ) : (
        <p className="mt-5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-neutral-600 shadow-sm lg:mt-8 lg:inline-block">
          All items are well stocked.
        </p>
      )}

      <div className="mt-5 grid gap-4 lg:mt-8 lg:grid-cols-2 lg:gap-5">
        {items.map((item) => {
          const isLow = stockStatus(item) === 'low'
          return (
            <StockCard
              key={item.id}
              item={item}
              stock={stockOf(item)}
              onStockChange={(stock) => setStock(item, stock)}
              highlight={isLow}
              actionLabel={isLow ? 'Restock now' : 'Update'}
              onAction={() => (isLow ? commit([item.id], () => item.maxStock) : commit([item.id]))}
            />
          )
        })}
      </div>
      {items.length === 0 && <p className="mt-10 text-center text-sm text-neutral-500">No items match your search.</p>}

      <div className="mt-6 lg:mt-10 lg:flex lg:justify-end">
        <Link
          to="/vendor/inventory"
          className="block rounded-2xl bg-lto-orange px-6 py-4 text-center font-bold tracking-wide text-white uppercase shadow-lg hover:brightness-95 lg:px-12"
        >
          Manage Restock Orders
        </Link>
      </div>
    </VendorPage>
  )
}
