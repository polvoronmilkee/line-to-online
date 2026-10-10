import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { signOut } from '../services/authService.js'
import BottomNav from '../components/customer/BottomNav.jsx'
import CustomerHeader, { container } from '../components/customer/CustomerHeader.jsx'
import FoodCard from '../components/customer/FoodCard.jsx'
import { StarIcon } from '../components/customer/Icons.jsx'
import { menuItems, shopDetails } from '../data/stallDetails.js'

// Shop details page: cover banner, shop info and the menu grid. Uses
// sample data until stalls and their menus come from Supabase.
export default function StallDetails() {
  const navigate = useNavigate()
  const { id } = useParams()
  // The URL id identifies the stall; the rest is sample content for now.
  const shop = { ...shopDetails, id: id ?? shopDetails.id }
  const [isFavorite, setIsFavorite] = useState(false)

  const pickLocation = () => {} // TODO: department & building picker
  const openNotifications = () => {} // TODO: notifications page
  const handleNavigate = () => {} // TODO: favorites, search, cart and profile pages
  const selectFood = (item) => navigate(`/stall/${id}/food/${item.id}`)

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-lto-cream pb-36 lg:pb-16">
      <CustomerHeader
        department="Department"
        building="Building"
        active="home"
        onPickLocation={pickLocation}
        onOpenNotifications={openNotifications}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      <main className={container}>
        <ShopCover shop={shop} />
        <ShopInfo
          shop={shop}
          isFavorite={isFavorite}
          onToggleFavorite={() => setIsFavorite((value) => !value)}
        />

        <section className="mt-6 lg:mt-10">
          <h2 className="text-2xl text-lto-black lg:text-3xl">Menu</h2>
          <p className="mb-3 text-sm text-neutral-500 lg:mb-4">
            All foods available in real-time.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {menuItems.map((item) => (
              <FoodCard key={item.id} item={item} onSelect={selectFood} />
            ))}
          </div>
        </section>
      </main>

      <BottomNav active="home" onNavigate={handleNavigate} />
    </div>
  )
}

// Stall banner, styled like the home carousel's shop banners until
// real banner photos come from Supabase storage.
function ShopCover({ shop }) {
  return (
    <div className="relative mt-3 flex aspect-[16/8] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-800 to-neutral-950 shadow-md sm:aspect-[16/6] lg:mt-5 lg:aspect-[16/4] lg:rounded-3xl">
      {/* Placeholder for the stall's banner photo. */}
      <span className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-lto-orange/40 to-transparent" />
      <span className="relative self-center pl-[6%] font-display text-4xl leading-[0.85] tracking-wider text-white sm:text-5xl lg:text-6xl">
        {shop.name.split(' ').map((word, index) => (
          <span key={index} className="block">
            {word}
          </span>
        ))}
      </span>
    </div>
  )
}

// Shop name, rating, favorite, address and prep time under the cover.
function ShopInfo({ shop, isFavorite, onToggleFavorite }) {
  return (
    <section className="mt-3 lg:mt-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="text-3xl leading-tight text-lto-black sm:text-4xl lg:text-5xl">
          {shop.name}
        </h1>
        <span className="flex items-center gap-1 text-sm font-semibold text-lto-navy lg:text-base">
          <StarIcon filled className="h-5 w-5" />
          {shop.rating.toFixed(1)}
        </span>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={isFavorite}
          className="ml-auto flex h-9 w-9 items-center justify-center rounded-full hover:bg-lto-peach"
        >
          <StarIcon
            filled={isFavorite}
            className={`h-7 w-7 ${isFavorite ? 'text-yellow-400' : 'text-lto-orange'}`}
          />
        </button>
      </div>

      <p className="mt-1 text-xs text-neutral-600 sm:text-sm lg:text-base">
        {shop.address} • {shop.prepTime} for prep
      </p>
      <a
        href="https://www.google.com/maps"
        target="_blank"
        rel="noreferrer"
        className="mt-0.5 block w-fit text-xs text-lto-orange underline lg:text-sm"
      >
        see google maps here
      </a>
    </section>
  )
}
