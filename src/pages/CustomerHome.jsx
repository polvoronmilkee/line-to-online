import { useState } from 'react'
import BottomNav from '../components/customer/BottomNav.jsx'
import CategoryScroller from '../components/customer/CategoryScroller.jsx'
import HomeHeader from '../components/customer/HomeHeader.jsx'
import RecommendedCarousel from '../components/customer/RecommendedCarousel.jsx'
import ShopCard from '../components/customer/ShopCard.jsx'
import { categories, featuredShops, recommendedShops } from '../data/placeholderHome.js'

// Shared width and side padding, so the header and content line up.
const container = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10'

// Customer home page. Uses placeholder data; the handlers below are no-ops
// until the stall, category, notification and location pages exist.
export default function CustomerHome({ onLogout }) {
  const [favorites, setFavorites] = useState(() => new Set())

  function toggleFavorite(shop) {
    setFavorites((current) => {
      const next = new Set(current)
      if (next.has(shop.id)) next.delete(shop.id)
      else next.add(shop.id)
      return next
    })
  }

  const openStall = () => {} // TODO: navigate to the stall page
  const openCategory = () => {} // TODO: show stalls under the category
  const pickLocation = () => {} // TODO: department & building picker
  const openNotifications = () => {} // TODO: notifications page
  const navigate = () => {} // TODO: favorites, search, cart and profile pages

  return (
    <div className="min-h-dvh bg-lto-cream pb-36 lg:pb-16">
      <header className="rounded-b-3xl bg-lto-orange pt-[max(1rem,env(safe-area-inset-top))] shadow-md lg:rounded-b-[2.5rem]">
        <div className={`${container} pt-4 pb-5 lg:pt-5 lg:pb-8`}>
          <HomeHeader
            department="Department"
            building="Building"
            active="home"
            onPickLocation={pickLocation}
            onOpenNotifications={openNotifications}
            onNavigate={navigate}
            onLogout={onLogout}
          />
          <p className="mt-5 mb-2 pl-4 text-sm tracking-[0.4em] text-white/90 lg:mt-8 lg:mb-3 lg:pl-0 lg:text-base">
            recommended
          </p>
          <RecommendedCarousel shops={recommendedShops} onSelect={openStall} />
        </div>
      </header>

      <main className={container}>
        <section className="mt-6 lg:mt-10">
          <SectionTitle>categories</SectionTitle>
          <CategoryScroller categories={categories} onSelect={openCategory} />
        </section>

        <section className="mt-6 lg:mt-10">
          <SectionTitle>featured for you</SectionTitle>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5 lg:gap-5 xl:grid-cols-6">
            {featuredShops.map((shop) => (
              <ShopCard
                key={shop.id}
                shop={shop}
                isFavorite={favorites.has(shop.id)}
                onToggleFavorite={toggleFavorite}
                onSelect={openStall}
              />
            ))}
          </div>
        </section>
      </main>

      <BottomNav active="home" onNavigate={navigate} />
    </div>
  )
}

function SectionTitle({ children }) {
  return (
    <h2 className="mb-2 font-sans text-sm font-semibold tracking-normal text-neutral-600 lg:mb-3 lg:text-lg">
      {children}
    </h2>
  )
}
