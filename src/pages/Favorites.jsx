import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import CustomerPage, { PageMessage, SectionTitle } from '../components/customer/CustomerPage.jsx'
import FoodCard from '../components/customer/FoodCard.jsx'
import { StarIcon } from '../components/customer/Icons.jsx'
import ShopCard from '../components/customer/ShopCard.jsx'
import { useSession } from '../hooks/useSession.js'
import {
  listFavoriteMenuItems,
  listFavoriteStalls,
  removeFavoriteMenuItem,
  removeFavoriteStall,
} from '../services/favoriteService.js'

// The customer's saved stalls and dishes, newest first.
export default function Favorites() {
  const navigate = useNavigate()
  const { user } = useSession()
  const [stalls, setStalls] = useState([])
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('loading')

  const load = useCallback(async () => {
    try {
      const [stallList, itemList] = await Promise.all([listFavoriteStalls(user.id), listFavoriteMenuItems(user.id)])
      // A stall or dish can be removed while it's still favorited.
      setStalls(stallList.filter((favorite) => favorite.stall))
      setItems(itemList.filter((favorite) => favorite.item))
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [user.id])

  useEffect(() => {
    load()
  }, [load])

  // Removing shows at once; the card comes back if the request fails.
  async function removeStall(stallId) {
    setStalls((current) => current.filter((favorite) => favorite.stallId !== stallId))
    try {
      await removeFavoriteStall(user.id, stallId)
    } catch {
      load()
    }
  }

  async function removeItem(menuItemId) {
    setItems((current) => current.filter((favorite) => favorite.menuItemId !== menuItemId))
    try {
      await removeFavoriteMenuItem(user.id, menuItemId)
    } catch {
      load()
    }
  }

  const isEmpty = stalls.length === 0 && items.length === 0

  return (
    <CustomerPage active="favorites">
      <h1 className="mt-6 text-3xl text-lto-orange lg:mt-10 lg:text-4xl">Favorites</h1>

      {status === 'loading' && <PageMessage>Loading your favorites…</PageMessage>}
      {status === 'error' && (
        <PageMessage
          onRetry={() => {
            setStatus('loading')
            load()
          }}
        >
          We couldn&apos;t load your favorites. Check your connection.
        </PageMessage>
      )}
      {status === 'ready' && isEmpty && (
        <PageMessage>
          Nothing saved yet. Tap the star on a stall to keep it here.{' '}
          <Link to="/home" className="font-semibold text-lto-orange underline">
            Find something to eat
          </Link>
        </PageMessage>
      )}

      {stalls.length > 0 && (
        <section className="mt-5">
          <SectionTitle>favorite stalls</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5">
            {stalls.map((favorite) => (
              <ShopCard
                key={favorite.stallId}
                shop={favorite.stall}
                isFavorite
                onToggleFavorite={() => removeStall(favorite.stallId)}
                onSelect={() => navigate(`/stall/${favorite.stallId}`)}
              />
            ))}
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section className="mt-6 lg:mt-10">
          <SectionTitle>favorite dishes</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {items.map((favorite) => (
              <div key={favorite.menuItemId} className="relative">
                <FoodCard
                  item={favorite.item}
                  showStall
                  onSelect={() => navigate(`/stall/${favorite.item.stallId}/food/${favorite.menuItemId}`)}
                />
                <button
                  type="button"
                  onClick={() => removeItem(favorite.menuItemId)}
                  aria-label="Remove from favorites"
                  className="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full"
                >
                  <StarIcon filled className="h-6 w-6 text-yellow-400 drop-shadow" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </CustomerPage>
  )
}
