import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import CustomerPage, { PageMessage } from '../components/customer/CustomerPage.jsx'
import FoodCard from '../components/customer/FoodCard.jsx'
import { SearchIcon } from '../components/customer/Icons.jsx'
import { useFavoriteMenuItems } from '../hooks/useFavoriteMenuItems.js'
import { useSession } from '../hooks/useSession.js'
import { searchMenu } from '../services/customerService.js'

// Search dishes by name across all stalls. The text is kept in the URL
// (?q=adobo) so Back returns to the same results.
export default function Search() {
  const navigate = useNavigate()
  const { user } = useSession()
  const { favorites, toggleFavorite } = useFavoriteMenuItems(user.id)
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const [text, setText] = useState(query)
  const [results, setResults] = useState({ query: '', items: [], status: 'idle' })

  // Search shortly after typing stops.
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = text.trim()
      if (trimmed !== query) setParams(trimmed ? { q: trimmed } : {}, { replace: true })
    }, 300)
    return () => clearTimeout(timer)
  }, [text, query, setParams])

  useEffect(() => {
    if (!query) return
    let active = true
    searchMenu(query)
      .then((items) => active && setResults({ query, items, status: 'ready' }))
      .catch(() => active && setResults({ query, items: [], status: 'error' }))
    return () => {
      active = false
    }
  }, [query])

  const current = results.query === query ? results : { items: [], status: query ? 'loading' : 'idle' }

  return (
    <CustomerPage active="search" back>
      <label className="relative mt-6 block lg:mt-10">
        <span className="sr-only">Search dishes</span>
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-lto-primary-ink" />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search dishes, e.g. adobo"
          autoFocus
          className="w-full rounded-2xl border-[1.5px] border-lto-primary-line/50 bg-lto-surface py-3.5 pr-4 pl-12 text-base text-lto-black placeholder:text-neutral-400 focus:border-lto-primary-line focus:ring-2 focus:ring-lto-primary-line/20 focus:outline-none"
        />
      </label>

      <section className="mt-5">
        {current.status === 'idle' && <PageMessage>Type a dish name to search every stall.</PageMessage>}
        {current.status === 'loading' && <PageMessage>Searching…</PageMessage>}
        {current.status === 'error' && <PageMessage>We couldn&apos;t search right now. Check your connection.</PageMessage>}
        {current.status === 'ready' && current.items.length === 0 && (
          <PageMessage>No results for &ldquo;{query}&rdquo;.</PageMessage>
        )}
        {current.status === 'ready' && current.items.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {current.items.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                showStall
                isFavorite={favorites.has(item.id)}
                onToggleFavorite={(food) => toggleFavorite(food.id)}
                onSelect={() => navigate(`/stall/${item.stallId}/food/${item.id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </CustomerPage>
  )
}
