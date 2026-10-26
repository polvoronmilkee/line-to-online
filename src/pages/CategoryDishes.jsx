import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import CustomerPage, { PageMessage, SectionTitle } from '../components/customer/CustomerPage.jsx'
import FoodCard from '../components/customer/FoodCard.jsx'
import { useFavoriteMenuItems } from '../hooks/useFavoriteMenuItems.js'
import { useSession } from '../hooks/useSession.js'
import { listCategories, listMenuByCategory } from '../services/customerService.js'

// A category tapped on the home page: its dishes from every stall.
export default function CategoryDishes() {
  const navigate = useNavigate()
  const { categoryId } = useParams()
  const { user } = useSession()
  const { favorites, toggleFavorite } = useFavoriteMenuItems(user.id)
  const [category, setCategory] = useState(null)
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('loading')

  const load = useCallback(async () => {
    try {
      const [categories, dishes] = await Promise.all([listCategories(), listMenuByCategory(categoryId)])
      setCategory(categories.find((c) => c.id === categoryId) ?? null)
      setItems(dishes)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [categoryId])

  useEffect(() => {
    load()
  }, [load])

  return (
    <CustomerPage active="home" back>
      <section className="mt-6 lg:mt-10">
        <SectionTitle>{category ? category.name : 'category'}</SectionTitle>

        {status === 'loading' && <PageMessage>Loading dishes…</PageMessage>}
        {status === 'error' && (
          <PageMessage
            onRetry={() => {
              setStatus('loading')
              load()
            }}
          >
            We couldn&apos;t load these dishes. Check your connection.
          </PageMessage>
        )}
        {status === 'ready' && items.length === 0 && (
          <PageMessage>No stall has dishes in this category yet.</PageMessage>
        )}
        {status === 'ready' && items.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {items.map((item) => (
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
