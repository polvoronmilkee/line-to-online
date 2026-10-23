import { stockStatus } from '../../services/customerService.js'
import FoodImage from './FoodImage.jsx'
import { StarIcon, WarningIcon } from './Icons.jsx'
import StockLabel from './StockLabel.jsx'

// Menu item card: photo, name, price, description and stock. Sold-out and
// unavailable dishes are grayed out with a badge, and dishes with allergens
// get a red flag on the photo. showStall adds the stall name, for results
// that mix stalls (search, categories). The star saves the dish when
// onToggleFavorite is given.
export default function FoodCard({ item, onSelect, showStall = false, isFavorite = false, onToggleFavorite }) {
  const status = stockStatus(item)
  const blocked = status === 'sold-out' || status === 'unavailable'

  return (
    <div className="relative h-full overflow-hidden rounded-2xl border-[1.5px] border-lto-navy/35 bg-lto-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(item)}
        className={`flex h-full w-full flex-col overflow-hidden rounded-2xl text-left ${blocked ? 'opacity-60 grayscale' : ''}`}
      >
        <span className="relative block w-full">
          <FoodImage src={item.imageUrl} className="aspect-[4/3]" />
          {item.allergens?.length > 0 && (
            <span
              title={item.allergens.join(', ')}
              className="absolute bottom-1.5 left-1.5 flex max-w-[calc(100%-0.75rem)] items-center gap-1 rounded-full bg-lto-red-warning px-2 py-0.5 text-[0.6rem] font-semibold text-white shadow-sm lg:text-xs"
            >
              <WarningIcon className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
              <span className="truncate">Contains allergens</span>
              <span className="sr-only">: {item.allergens.join(', ')}</span>
            </span>
          )}
          {blocked && (
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="rounded-full bg-black/80 px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase">
                {status === 'sold-out' ? 'Sold out' : 'Unavailable'}
              </span>
            </span>
          )}
        </span>
        {/* Every line keeps its height even when empty, so cards in a row line up. */}
        <span className="flex w-full flex-1 flex-col px-2 pt-1.5 pb-2 lg:px-3 lg:pt-2 lg:pb-3">
          <span className="line-clamp-2 min-h-[10px] text-xs leading-snug font-bold text-lto-black sm:text-sm lg:text-base">
            {item.name}
          </span>
          {showStall && (
            <span className="block min-h-[1lh] truncate text-[0.65rem] text-lto-ink lg:text-xs">{item.stallName}</span>
          )}
          <span className="block text-sm font-semibold text-lto-primary-ink lg:text-base">₱{item.price.toFixed(2)}</span>
          <span className="mt-0.5 line-clamp-2 min-h-[2lh] text-[0.6rem] leading-snug text-neutral-600 sm:text-[0.65rem] lg:text-xs">
            {item.description}
          </span>
          <StockLabel item={item} className="mt-auto block pt-1 text-[0.6rem] sm:text-[0.65rem] lg:text-xs" />
        </span>
      </button>

      {onToggleFavorite && (
        <button
          type="button"
          onClick={() => onToggleFavorite(item)}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={isFavorite}
          className="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/70 backdrop-blur-sm"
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
