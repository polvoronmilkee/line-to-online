import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import CategoryScroller from '../components/customer/CategoryScroller.jsx'
import CustomerPage, { PageMessage, SectionTitle } from '../components/customer/CustomerPage.jsx'
import RecommendedCarousel from '../components/customer/RecommendedCarousel.jsx'
import ShopCard from '../components/customer/ShopCard.jsx'
import { useSession } from '../hooks/useSession.js'
import { listStalls, listCategories } from '../services/customerService.js'
import { listFavoriteStalls, toggleFavoriteStall } from '../services/favoriteService.js'

const SHOWN_ON_HOME = 6

// Customer home page: recommended stalls, categories and the stalls section.
export default function CustomerHome() {
  const navigate = useNavigate()
  const { user } = useSession()
  const [stalls, setStalls] = useState([])
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [favorites, setFavorites] = useState(() => new Set())

  const load = useCallback(async () => {
    try {
      const [stallList, categoryList] = await Promise.all([listStalls(), listCategories()])
      setStalls(stallList)
      setCategories(categoryList.map((c) => ({ id: c.id, label: c.name })))
      setStatus('ready')
    } catch {
      setStatus('error')
    }

    // Stars are secondary: if they fail, the page still works unstarred.
    try {
      const favoriteList = await listFavoriteStalls(user.id)
      setFavorites(new Set(favoriteList.map((favorite) => favorite.stallId)))
    } catch {
      setFavorites(new Set())
    }
  }, [user.id])

  useEffect(() => {
    load()
  }, [load])

  // The star flips at once; it flips back if saving fails.
  async function toggleFavorite(shop) {
    const wasFavorite = favorites.has(shop.id)
    setFavorites((current) => {
      const next = new Set(current)
      if (wasFavorite) next.delete(shop.id)
      else next.add(shop.id)
      return next
    })
    try {
      await toggleFavoriteStall(user.id, shop.id)
    } catch {
      setFavorites((current) => {
        const next = new Set(current)
        if (wasFavorite) next.add(shop.id)
        else next.delete(shop.id)
        return next
      })
    }
  }

  const openStall = (shop) => navigate(`/stall/${shop.id}`)
  const openCategory = (category) => navigate(`/category/${category.id}`)

  // Open stalls first, then the best rated.
  const ranked = [...stalls].sort((a, b) => b.isOpen - a.isOpen || (b.rating ?? 0) - (a.rating ?? 0))

  return (
    <CustomerPage
      active="home"
      header={
        ranked.length > 0 && (
          <>
            <p className="mt-5 mb-2 pl-4 text-sm tracking-[0.4em] text-lto-on-primary/90 lg:mt-8 lg:mb-3 lg:pl-0 lg:text-base">
              recommended
            </p>
            <RecommendedCarousel shops={ranked.slice(0, 4)} onSelect={openStall} />
          </>
        )
      }
    >
      {status === 'loading' && <PageMessage>Loading stalls…</PageMessage>}
      {status === 'error' && (
        <PageMessage
          onRetry={() => {
            setStatus('loading')
            load()
          }}
        >
          We couldn&apos;t load the stalls. Check your connection.
        </PageMessage>
      )}

      {status === 'ready' && (
        <>
          <section className="mt-6 lg:mt-10">
            <SectionTitle>categories</SectionTitle>
            <CategoryScroller categories={categories} onSelect={openCategory} />
          </section>

          <section className="mt-6 lg:mt-10">
            <SectionTitle
              action={
                stalls.length > 0 && (
                  <Link to="/stalls" className="text-sm font-semibold text-lto-primary-ink hover:underline">
                    See all stalls
                  </Link>
                )
              }
            >
              stalls
            </SectionTitle>
            {stalls.length === 0 ? (
              <PageMessage>No stalls are open on Line to Online yet. Check back soon!</PageMessage>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5 xl:grid-cols-5">
                {ranked.slice(0, SHOWN_ON_HOME).map((shop) => (
                  <ShopCard
                    key={shop.id}
                    shop={shop}
                    isFavorite={favorites.has(shop.id)}
                    onToggleFavorite={toggleFavorite}
                    onSelect={openStall}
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
