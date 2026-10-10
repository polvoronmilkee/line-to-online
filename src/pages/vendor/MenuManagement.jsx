import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ImageOff, Pencil, Plus, Search } from 'lucide-react'
import VendorHeader from '../../components/vendor/VendorHeader.jsx'
import { useSession } from '../../hooks/useSession.js'
import { getMyStall, listCategories, listMenuItems, setMenuItemAvailability } from '../../services/menuService.js'

const peso = (n) => `₱${Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`

// Menu Management: the vendor's current menu, with search, a category
// filter, and links to add or edit items.
export default function MenuManagement() {
  const navigate = useNavigate()
  const { user } = useSession()
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [toggleError, setToggleError] = useState('')

  const load = useCallback(async () => {
    try {
      const stall = await getMyStall(user.id)
      // No stall yet: set one up before adding a menu.
      if (!stall) return navigate('/vendor/setup', { replace: true })
      const [menu, cats] = await Promise.all([listMenuItems(stall.id), listCategories()])
      setItems(menu)
      setCategories(cats)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [user.id, navigate])

  useEffect(() => {
    load()
  }, [load])

  // Flip the switch right away, and undo it if saving fails.
  async function toggleAvailability(item) {
    const next = !item.is_available
    const setAvailable = (value) =>
      setItems((list) => list.map((i) => (i.id === item.id ? { ...i, is_available: value } : i)))
    setToggleError('')
    setAvailable(next)
    try {
      await setMenuItemAvailability(item.id, next)
    } catch {
      setAvailable(!next)
      setToggleError(`We couldn't update ${item.name}. Check your connection and try again.`)
    }
  }

  const search = query.trim().toLowerCase()
  const shown = items.filter(
    (item) =>
      (!categoryId || item.category_id === categoryId) &&
      (!search ||
        item.name.toLowerCase().includes(search) ||
        item.category?.name.toLowerCase().includes(search)),
  )

  return (
    <div className="min-h-dvh bg-[#FBF8F0] pb-32 text-neutral-700">
      <VendorHeader title="MENU ITEMS" backTo="/home" backLabel="Home" />

      <main className="mx-auto max-w-5xl px-5 md:px-10">
        {status === 'loading' && (
          <div className="mt-6 animate-pulse space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-neutral-200" />
            ))}
          </div>
        )}

        {status === 'error' && (
          <div className="mt-10 flex flex-col items-center gap-3 text-center">
            <p>We couldn&apos;t load your menu.</p>
            <button
              type="button"
              onClick={() => {
                setStatus('loading')
                load()
              }}
              className="h-11 rounded-xl bg-[#C2571A] px-5 text-sm font-medium text-white"
            >
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && (
          <>
            <h2 className="mt-6 text-2xl font-sans font-normal tracking-normal">
              Current Menu ({items.length} {items.length === 1 ? 'item' : 'items'})
            </h2>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">Search menu</span>
                <Search className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search (Pizza, Pasta…)"
                  className="h-12 w-full rounded-xl border border-neutral-300 bg-white pr-3 pl-10 text-base"
                />
              </label>
              <label className="sm:w-56">
                <span className="sr-only">Filter by category</span>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 text-base"
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {toggleError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {toggleError}
              </p>
            )}

            {items.length === 0 ? (
              <p className="mt-10 text-center text-neutral-500">
                Your menu is empty. Add your first item so customers can order it.
              </p>
            ) : shown.length === 0 ? (
              <p className="mt-10 text-center text-neutral-500">No items match your search.</p>
            ) : (
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {shown.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm transition hover:shadow-md"
                  >
                    <Link to={`/vendor/menu/${item.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <span
                        className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-lto-peach ${
                          item.is_available ? '' : 'opacity-40 grayscale'
                        }`}
                      >
                        {item.image_url ? (
                          <img src={item.image_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <ImageOff className="h-6 w-6 text-lto-orange/50" aria-hidden="true" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-lto-black">{item.name}</span>
                        <span className="block text-sm text-neutral-500">
                          {peso(item.price)}
                          {item.category && ` • ${item.category.name}`}
                        </span>
                        {!item.is_available && (
                          <span className="mt-0.5 block text-xs font-semibold text-red-700 uppercase">Unavailable</span>
                        )}
                      </span>
                      <Pencil className="h-5 w-5 shrink-0 text-[#C2571A]" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.is_available}
                      aria-label={`${item.name} available to order`}
                      onClick={() => toggleAvailability(item)}
                      className={`flex h-8 w-14 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        item.is_available ? 'justify-end bg-green-700' : 'justify-start bg-neutral-400'
                      }`}
                    >
                      <span className="h-7 w-7 rounded-full bg-white" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>

      {status === 'ready' && (
        <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#FBF8F0] px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Link
            to="/vendor/menu/new"
            className="mx-auto flex h-14 max-w-md items-center justify-center gap-2 rounded-2xl bg-[#C2571A] text-lg font-semibold text-white shadow-md"
          >
            <Plus className="h-6 w-6" aria-hidden="true" />
            Add new item
          </Link>
        </div>
      )}
    </div>
  )
}
