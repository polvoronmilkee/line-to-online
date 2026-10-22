import { SearchIcon } from './Icons.jsx'
import { usedCategories } from './stock.js'
import { useVendor } from '../../hooks/useVendor.js'

// Search box and category pills above the inventory and low stock lists.
// `category` is a category id, or null for all.
export default function ItemFilters({ query, onQueryChange, category, onCategoryChange }) {
  const { categories, menuItems } = useVendor()
  const pills = [{ id: null, name: 'All' }, ...usedCategories(categories, menuItems)]

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
      <label className="flex items-center gap-3 rounded-2xl border-[1.5px] border-lto-black/70 bg-lto-surface px-4 py-3 focus-within:border-lto-primary-line lg:w-80">
        <SearchIcon className="h-5 w-5 shrink-0 text-lto-primary-ink" />
        <span className="sr-only">Search items</span>
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search..."
          className="w-full bg-transparent text-sm text-lto-black placeholder:text-neutral-400 focus:outline-none sm:text-base"
        />
      </label>

      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
        {pills.map(({ id, name }) => {
          const selected = category === id
          return (
            <button
              key={name}
              type="button"
              onClick={() => onCategoryChange(id)}
              aria-pressed={selected}
              className={`shrink-0 rounded-full border-[1.5px] border-lto-black/70 px-5 py-1.5 text-sm font-semibold transition ${
                selected ? 'bg-neutral-500 text-white' : 'bg-lto-surface text-lto-black hover:bg-lto-primary-soft'
              }`}
            >
              {name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
