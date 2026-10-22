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

// Items running low or sold out, most urgent first. Type the new count and
// press "Restock" to save it.
export default function LowStock() {
  const { menuItems } = useVendor()
  const { stockOf, setStock, commit, isSaving, error } = useStockDrafts()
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
          className="mt-5 flex items-center gap-3 rounded-full bg-lto-red-warning px-5 py-2.5 font-bold tracking-wide text-white uppercase shadow-md lg:mt-8 lg:inline-flex lg:pr-10"
        >
          <AlertIcon className="h-7 w-7 shrink-0" />
          Urgent stock alert: {urgentCount} {urgentCount === 1 ? 'item' : 'items'} running low
        </p>
      ) : (
        <p className="mt-5 rounded-full bg-lto-surface px-5 py-2.5 text-sm font-semibold text-neutral-600 shadow-sm lg:mt-8 lg:inline-block">
          {menuItems.length === 0 ? 'No menu items yet.' : 'No items are running low.'}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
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
              actionLabel={isLow || stockStatus(item) === 'unavailable' ? 'Restock' : 'Update'}
              onAction={() => commit([item.id])}
              saving={isSaving(item.id)}
            />
          )
        })}
      </div>
      {menuItems.length > 0 && items.length === 0 && (
        <p className="mt-10 text-center text-sm text-neutral-500">No items match your search.</p>
      )}

      <div className="mt-6 lg:mt-10 lg:flex lg:justify-end">
        <Link
          to="/vendor/inventory"
          className="block rounded-2xl bg-lto-primary px-6 py-4 text-center font-bold tracking-wide text-lto-on-primary uppercase shadow-lg hover:brightness-95 lg:px-12"
        >
          Manage Inventory
        </Link>
      </div>
    </VendorPage>
  )
}
