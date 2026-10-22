import { StarIcon } from './Icons.jsx'
import { DEFAULT_STALL_COLOR, StallLogo } from './StallCover.jsx'

// Stall card for the home grid. Tapping the card opens the stall; tapping
// the star toggles it in favorites.
export default function ShopCard({ shop, isFavorite, onToggleFavorite, onSelect }) {
  const color = shop.color || DEFAULT_STALL_COLOR
  const details = [shop.prepMinutes && `${shop.prepMinutes} mins prep.`, shop.category].filter(Boolean).join(' • ')

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-[1.5px] bg-lto-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        shop.isOpen ? 'border-lto-navy' : 'border-lto-primary-line'
      }`}
    >
      <button type="button" onClick={() => onSelect(shop)} className="block w-full text-left">
        {/* Banner over the theme color, with the logo on top. The color edge shows even under a banner. */}
        <span
          className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b-4 ${shop.isOpen ? '' : 'grayscale'}`}
          style={{ backgroundColor: color, borderColor: color }}
        >
          {shop.bannerUrl && <img src={shop.bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          {(shop.logoUrl || !shop.bannerUrl) && <StallLogo stall={shop} className="relative h-28 w-28 lg:h-24 lg:w-24" />}
        </span>
        <span className="block px-2 pt-1.5 pb-2 lg:px-3 lg:pt-2 lg:pb-3">
          <span className="flex items-start justify-between gap-1.5">
            <span className="line-clamp-2 text-sm leading-tight font-bold break-words text-lto-black lg:text-base">{shop.name}</span>
            <span
              className={`mt-0.5 shrink-0 text-[0.6rem] font-medium tracking-wide uppercase lg:text-[0.65rem] ${
                shop.isOpen ? 'text-neutral-500' : 'text-lto-primary-ink'
              }`}
            >
              {shop.isOpen ? 'Open' : 'Closed'}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-[0.65rem] text-neutral-600 lg:text-xs">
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
            className={`h-6 w-6 drop-shadow ${isFavorite ? 'text-yellow-400' : 'text-lto-primary-ink'}`}
          />
        </button>
      )}
    </div>
  )
}
