import { useState } from 'react'
import ItemFilters from '../../components/vendor/ItemFilters.jsx'
import StockCard from '../../components/vendor/StockCard.jsx'
import { filterItems } from '../../components/vendor/stock.js'
import { useStockDrafts } from '../../components/vendor/useStockDrafts.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

// Stock counts for every menu item. Each card saves on its own, or
// "Update inventory" saves every changed card at once.
export default function Inventory() {
  const { menuItems } = useVendor()
  const { stockOf, setStock, dirtyIds, commit } = useStockDrafts()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(null)

  const items = filterItems(menuItems, { query, category })

  return (
    <VendorPage title="Inventory Management">
      <ItemFilters query={query} onQueryChange={setQuery} category={category} onCategoryChange={setCategory} />

      <div className="mt-5 grid gap-4 lg:mt-8 lg:grid-cols-2 lg:gap-5">
        {items.map((item) => (
          <StockCard
            key={item.id}
            item={item}
            stock={stockOf(item)}
            onStockChange={(stock) => setStock(item, stock)}
            onAction={() => commit([item.id])}
          />
        ))}
      </div>
      {items.length === 0 && <p className="mt-10 text-center text-sm text-neutral-500">No items match your search.</p>}

      <div className="sticky bottom-28 mt-6 lg:bottom-6 lg:mt-10 lg:flex lg:justify-end">
        <button
          type="button"
          onClick={() => commit(dirtyIds)}
          disabled={dirtyIds.length === 0}
          className="w-full rounded-2xl bg-lto-orange px-6 py-4 font-display text-2xl tracking-wider text-white uppercase shadow-lg hover:brightness-95 disabled:bg-neutral-400 lg:w-auto lg:px-12"
        >
          Update Inventory{dirtyIds.length > 0 && ` (${dirtyIds.length})`}
        </button>
      </div>
    </VendorPage>
  )
}
