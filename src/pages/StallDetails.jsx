import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import CustomerPage, { PageMessage } from '../components/customer/CustomerPage.jsx'
import FoodCard from '../components/customer/FoodCard.jsx'
import { StarIcon } from '../components/customer/Icons.jsx'
import StallCover from '../components/customer/StallCover.jsx'
import { useFavoriteMenuItems } from '../hooks/useFavoriteMenuItems.js'
import { useSession } from '../hooks/useSession.js'
import { getStall, listStallMenu, watchStallMenu } from '../services/customerService.js'
import { isStallFavorited, toggleFavoriteStall } from '../services/favoriteService.js'

// Shop details page: cover banner, shop info and the menu grid. The menu
// updates live when the vendor or another order changes stock or prices.
export default function StallDetails() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user } = useSession()
  const [shop, setShop] = useState(null)
  const [menu, setMenu] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | missing | error
  const [category, setCategory] = useState(null)
  const [isFavorite, setIsFavorite] = useState(false)
  const { favorites, toggleFavorite: toggleDishFavorite } = useFavoriteMenuItems(user.id)

  const load = useCallback(async () => {
    try {
      const [stall, items, favorited] = await Promise.all([getStall(id), listStallMenu(id), isStallFavorited(user.id, id)])
      if (!stall) return setStatus('missing')
      setShop(stall)
      setMenu(items)
      setIsFavorite(favorited)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [id, user.id])

  useEffect(() => {
    load()
  }, [load])

  // Reload the menu whenever one of this stall's items changes.
  useEffect(
    () =>
      watchStallMenu(id, () => {
        listStallMenu(id)
          .then(setMenu)
          .catch(() => {})
      }),
    [id],
  )

  // The star flips at once; it flips back if saving fails.
  async function toggleFavorite() {
    const next = !isFavorite
    setIsFavorite(next)
    try {
      await toggleFavoriteStall(user.id, id)
    } catch {
      setIsFavorite(!next)
    }
  }

  // Category chips: only the categories this stall actually has.
  const categories = [...new Map(menu.filter((i) => i.category).map((i) => [i.categoryId, i.category]))].sort((a, b) =>
    a[1].localeCompare(b[1]),
  )
  const shown = category ? menu.filter((item) => item.categoryId === category) : menu

  return (
    <CustomerPage active="home" back>
      {status === 'loading' && <PageMessage>Loading stall…</PageMessage>}
      {status === 'missing' && <PageMessage>This stall doesn&apos;t exist anymore.</PageMessage>}
      {status === 'error' && (
        <PageMessage
          onRetry={() => {
            setStatus('loading')
            load()
          }}
        >
          We couldn&apos;t load this stall. Check your connection.
        </PageMessage>
      )}

      {status === 'ready' && (
        <>
          <StallCover
            stall={shop}
            className="mt-3 aspect-[16/8] w-full rounded-2xl sm:aspect-[16/6] lg:mt-5 lg:aspect-[16/4] lg:rounded-3xl"
          />
          <ShopInfo shop={shop} isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />

          <section className="mt-6 lg:mt-10">
            <h2 className="text-2xl text-lto-black lg:text-3xl">Menu</h2>
            <p className="mb-3 text-sm text-neutral-500 lg:mb-4">All foods available in real-time.</p>

            {categories.length > 1 && (
              <div className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by category">
                <CategoryChip selected={!category} onClick={() => setCategory(null)}>
                  All
                </CategoryChip>
                {categories.map(([categoryId, name]) => (
                  <CategoryChip key={categoryId} selected={category === categoryId} onClick={() => setCategory(categoryId)}>
                    {name}
                  </CategoryChip>
                ))}
              </div>
            )}

            {menu.length === 0 ? (
              <PageMessage>This stall hasn&apos;t added any dishes yet.</PageMessage>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
                {shown.map((item) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                    isFavorite={favorites.has(item.id)}
                    onToggleFavorite={(food) => toggleDishFavorite(food.id)}
                    onSelect={() => navigate(`/stall/${id}/food/${item.id}`)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </CustomerPage>
  )
}

function CategoryChip({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`h-9 shrink-0 rounded-full border-[1.5px] px-4 text-sm font-medium transition ${
        selected ? 'border-lto-primary-line bg-lto-primary text-lto-on-primary' : 'border-lto-primary-line/50 bg-lto-surface text-lto-primary-ink'
      }`}
    >
      {children}
    </button>
  )
}

// Shop name, rating, favorite, open status and prep time under the cover.
function ShopInfo({ shop, isFavorite, onToggleFavorite }) {
  return (
    <section className="mt-3 lg:mt-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="text-3xl leading-tight text-lto-black sm:text-4xl lg:text-5xl">{shop.name}</h1>
        {/* <span className="flex items-center gap-1 text-sm font-semibold text-lto-ink lg:text-base">
          <StarIcon filled className="h-5 w-5" />
          {shop.rating === null ? 'New' : shop.rating.toFixed(1)}
        </span> */}
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={isFavorite}
          className="ml-auto flex h-9 w-9 items-center justify-center rounded-full hover:bg-lto-primary-soft"
        >
          <StarIcon filled={isFavorite} className={`h-7 w-7 ${isFavorite ? 'text-yellow-400' : 'text-lto-primary-ink'}`} />
        </button>
      </div>

      <p className="mt-1 text-xs text-neutral-600 sm:text-sm lg:text-base">
        <span className={`font-semibold ${shop.isOpen ? 'text-green-700' : 'text-lto-primary-ink'}`}>
          {shop.isOpen ? 'Open now' : 'Closed'}
        </span>
        {shop.prepMinutes && ` • about ${shop.prepMinutes} mins prep`}
      </p>
      {shop.description && <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">{shop.description}</p>}
    </section>
  )
}
