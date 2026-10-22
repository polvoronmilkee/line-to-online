import { useState } from 'react'
import { Link } from 'react-router'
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
  const { stockOf, setStock, dirtyIds, commit, isSaving, saving, error } = useStockDrafts()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(null)

  const items = filterItems(menuItems, { query, category })

  return (
    <VendorPage title="Inventory Management">
      <ItemFilters query={query} onQueryChange={setQuery} category={category} onCategoryChange={setCategory} />

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 grid gap-4 lg:mt-8 lg:grid-cols-2 lg:gap-5">
        {items.map((item) => (
          <StockCard
            key={item.id}
            item={item}
            stock={stockOf(item)}
            onStockChange={(stock) => setStock(item, stock)}
            onAction={() => commit([item.id])}
            saving={isSaving(item.id)}
          />
        ))}
      </div>
      {menuItems.length === 0 ? (
        <p className="mt-10 text-center text-sm text-neutral-500">
          No menu items yet.{' '}
          <Link to="/vendor/menu/new" className="font-semibold text-lto-primary-ink underline">
            Add your first item
          </Link>
        </p>
      ) : (
        items.length === 0 && <p className="mt-10 text-center text-sm text-neutral-500">No items match your search.</p>
      )}

      <div className="sticky bottom-28 mt-6 lg:bottom-6 lg:mt-10 lg:flex lg:justify-end">
        <button
          type="button"
          onClick={() => commit(dirtyIds)}
          disabled={dirtyIds.length === 0 || saving}
          className="w-full rounded-2xl bg-lto-primary px-6 py-4 font-display text-2xl tracking-wider text-lto-on-primary uppercase shadow-lg hover:brightness-95 disabled:bg-neutral-400 lg:w-auto lg:px-12"
        >
          {saving ? 'Saving…' : 'Update Inventory'}
          {!saving && dirtyIds.length > 0 && ` (${dirtyIds.length})`}
        </button>
      </div>
    </VendorPage>
  )
}
