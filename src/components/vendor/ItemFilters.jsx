import { menuCategories } from '../../data/placeholderVendor.js'
import { SearchIcon } from './Icons.jsx'

// Search box and category pills above the inventory and low stock lists.
export default function ItemFilters({ query, onQueryChange, category, onCategoryChange }) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
      <label className="flex items-center gap-3 rounded-2xl border-[1.5px] border-lto-black/70 bg-white px-4 py-3 focus-within:border-lto-orange lg:w-80">
        <SearchIcon className="h-5 w-5 shrink-0 text-lto-orange" />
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
        {['All', ...menuCategories].map((label) => {
          const value = label === 'All' ? null : label
          const selected = category === value
          return (
            <button
              key={label}
              type="button"
              onClick={() => onCategoryChange(value)}
              aria-pressed={selected}
              className={`shrink-0 rounded-full border-[1.5px] border-lto-black/70 px-5 py-1.5 text-sm font-semibold transition ${
                selected ? 'bg-neutral-500 text-white' : 'bg-white text-lto-black hover:bg-lto-peach'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
