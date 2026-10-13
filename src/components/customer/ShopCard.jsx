import { StarIcon, UtensilsIcon } from './Icons.jsx'

// Stall card for the home grid. Tapping the card opens the stall; tapping
// the star toggles it in favorites.
export default function ShopCard({ shop, isFavorite, onToggleFavorite, onSelect }) {
  const photo = shop.bannerUrl ?? shop.logoUrl
  const details = [shop.prepMinutes && `${shop.prepMinutes} mins prep.`, shop.category].filter(Boolean).join(' • ')

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-[1.5px] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        shop.isOpen ? 'border-lto-navy' : 'border-lto-orange'
      }`}
    >
      <button type="button" onClick={() => onSelect(shop)} className="block w-full text-left">
        <span className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-lto-peach text-lto-orange/50">
          {photo ? (
            <img src={photo} alt="" className={`h-full w-full object-cover ${shop.isOpen ? '' : 'grayscale'}`} />
          ) : (
            <UtensilsIcon className="h-8 w-8 lg:h-10 lg:w-10" />
          )}
        </span>
        <span className="block px-2 pt-1.5 pb-2 lg:px-3 lg:pt-2 lg:pb-3">
          <span className="flex items-baseline justify-between gap-1">
            <span className="truncate text-xs font-bold text-lto-black sm:text-sm lg:text-base">{shop.name}</span>
            <span
              className={`shrink-0 text-[0.5rem] font-medium tracking-wide uppercase lg:text-[0.65rem] ${
                shop.isOpen ? 'text-neutral-500' : 'text-lto-orange'
              }`}
            >
              {shop.isOpen ? 'Open' : 'Closed'}
            </span>
          </span>
          <span className="block truncate text-[0.55rem] text-neutral-600 sm:text-[0.65rem] lg:text-xs">
            {details || 'No menu yet'}
          </span>
        </span>
      </button>

      {onToggleFavorite && (
        <button
          type="button"
          onClick={() => onToggleFavorite(shop)}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={isFavorite}
          className="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full"
        >
          <StarIcon
            filled={isFavorite}
            className={`h-6 w-6 drop-shadow ${isFavorite ? 'text-yellow-400' : 'text-lto-orange'}`}
          />
        </button>
      )}
    </div>
  )
}
