import { stockStatus } from '../../services/customerService.js'
import FoodImage from './FoodImage.jsx'
import StockLabel from './StockLabel.jsx'

// Menu item card: photo, name, price, description and stock. Sold-out and
// unavailable dishes are grayed out with a badge. showStall adds the stall
// name, for results that mix stalls (search, categories).
export default function FoodCard({ item, onSelect, showStall = false }) {
  const status = stockStatus(item)
  const blocked = status === 'sold-out' || status === 'unavailable'

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`block w-full overflow-hidden rounded-2xl border-[1.5px] border-lto-navy/35 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        blocked ? 'opacity-60 grayscale' : ''
      }`}
    >
      <span className="relative block w-full overflow-hidden pt-[75%]">
        <FoodImage src={item.imageUrl} className="absolute inset-0" />
        {blocked && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full bg-lto-black/80 px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase">
              {status === 'sold-out' ? 'Sold out' : 'Unavailable'}
            </span>
          </span>
        )}
      </span>
      <span className="block px-2 pt-1.5 pb-2 lg:px-3 lg:pt-2 lg:pb-3">
        <span className="block min-h-[2.5rem] text-xs leading-snug font-bold text-lto-black sm:text-sm lg:text-base">
          {item.name}
        </span>
        {showStall && item.stallName && (
          <span className="block truncate text-[0.65rem] text-lto-navy lg:text-xs">{item.stallName}</span>
        )}
        <span className="block text-sm font-semibold text-lto-orange lg:text-base">₱{item.price.toFixed(2)}</span>
        {item.description && (
          <span className="mt-0.5 line-clamp-2 block text-[0.6rem] text-neutral-600 sm:text-[0.65rem] lg:text-xs">
            {item.description}
          </span>
        )}
        <StockLabel item={item} className="mt-1 block text-[0.6rem] sm:text-[0.65rem] lg:text-xs" />
      </span>
    </button>
  )
}
