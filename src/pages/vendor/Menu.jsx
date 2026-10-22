import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ChevronIcon, PlusIcon } from '../../components/vendor/Icons.jsx'
import ItemThumb from '../../components/vendor/ItemThumb.jsx'
import MenuItemEditor from '../../components/vendor/MenuItemEditor.jsx'
import { categoryName, formatPeso, statusLabels, stockStatus, usedCategories } from '../../components/vendor/stock.js'
import { useVendor } from '../../hooks/useVendor.js'
import VendorPage from '../../components/vendor/VendorPage.jsx'

const selectClasses =
  'rounded-lg border-[1.5px] border-neutral-300 bg-lto-surface px-3 py-2 text-sm font-semibold text-lto-black focus:border-lto-primary-line focus:outline-none'

// The stall's menu. /vendor/menu lists the items; /vendor/menu/:itemId
// (or "new") opens the editor, beside the list on desktop and in place of
// it on phones.
export default function Menu() {
  const { itemId } = useParams()
  const { menuItems, categories } = useVendor()
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')

  const items = menuItems.filter(
    (item) =>
      (!category || item.categoryId === category) &&
      (!status || (status === 'available' ? stockStatus(item) !== 'unavailable' : stockStatus(item) === 'unavailable'))
  )
  const editing = itemId === 'new' ? null : menuItems.find((item) => item.id === itemId)

  return (
    <VendorPage
      title="Current Menu"
      actions={
        <Link
          to="/vendor/menu/new"
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-lto-primary-ink shadow-sm hover:bg-white/90"
        >
          <PlusIcon className="h-4 w-4" />
          New Item
        </Link>
      }
    >
      <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-8">
        <section className={itemId ? 'hidden lg:block' : ''}>
          <div className="flex flex-wrap gap-2">
            <label>
              <span className="sr-only">Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)} className={selectClasses}>
                <option value="">All Categories</option>
                {usedCategories(categories, menuItems).map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Status</span>
              <select value={status} onChange={(event) => setStatus(event.target.value)} className={selectClasses}>
                <option value="">Any Status</option>
                <option value="available">Available</option>
                <option value="unavailable">Not Available</option>
              </select>
            </label>
          </div>

          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {items.map((item) => (
              <li key={item.id}>
                <MenuRow item={item} selected={item.id === itemId} />
              </li>
            ))}
          </ul>
          {items.length === 0 && (
            <p className="mt-8 text-center text-sm text-neutral-500">
              {menuItems.length === 0 ? 'Your menu is empty. Add your first item with "New Item".' : 'No items match these filters.'}
            </p>
          )}
        </section>

        <section className={itemId ? '' : 'hidden lg:block'}>
          {itemId && (itemId === 'new' || editing) ? (
            <MenuItemEditor key={itemId} item={editing} />
          ) : itemId ? (
            <EmptyPanel>That item no longer exists.</EmptyPanel>
          ) : (
            <EmptyPanel>Select an item to edit it, or add a new one.</EmptyPanel>
          )}
        </section>
      </div>
    </VendorPage>
  )
}

function MenuRow({ item, selected }) {
  const { categories } = useVendor()
  const status = stockStatus(item)
  return (
    <Link
      to={`/vendor/menu/${item.id}`}
      aria-current={selected ? 'true' : undefined}
      className={`flex items-center gap-3 rounded-xl border-[1.5px] bg-lto-surface p-3 shadow-sm transition hover:shadow-md ${
        selected ? 'border-lto-primary-line' : 'border-neutral-200'
      }`}
    >
      <ItemThumb item={item} className="h-14 w-14" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold text-lto-black">{item.name}</span>
        <span className="block text-xs text-neutral-500">
          {categoryName(categories, item.categoryId)} • {formatPeso(item.price)} • {item.stock} in stock
        </span>
        <span className={`text-[0.65rem] font-bold uppercase ${status === 'unavailable' ? 'text-red-600' : status === 'low' ? 'text-lto-red-warning' : 'text-lto-primary-ink'}`}>
          {statusLabels[status]}
        </span>
      </span>
      <ChevronIcon className="h-4 w-4 shrink-0 text-neutral-400" />
    </Link>
  )
}

function EmptyPanel({ children }) {
  const navigate = useNavigate()
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border-[1.5px] border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
      {children}
      <button type="button" onClick={() => navigate('/vendor/menu')} className="text-lto-primary-ink underline lg:hidden">
        Back to menu
      </button>
    </div>
  )
}
