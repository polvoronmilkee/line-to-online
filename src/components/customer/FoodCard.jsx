import { UtensilsIcon } from './Icons.jsx'

// Menu item card for the shop details page. Shows the dish photo slot,
// name, price and a small prep/category note.
export default function FoodCard({ item, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="block w-full overflow-hidden rounded-2xl border-[1.5px] border-lto-navy/35 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      {/* Placeholder for the dish photo. */}
      <span className="flex aspect-[4/3] items-center justify-center bg-lto-peach text-lto-orange/50">
        <UtensilsIcon className="h-8 w-8 lg:h-10 lg:w-10" />
      </span>
      <span className="block px-2 pt-1.5 pb-2 lg:px-3 lg:pt-2 lg:pb-3">
        <span className="block min-h-[2.5rem] text-xs leading-snug font-bold text-lto-black sm:text-sm lg:text-base">
          {item.name}
        </span>
        <span className="block text-sm font-semibold text-lto-orange lg:text-base">
          ₱{item.price.toFixed(2)}
        </span>
        <span className="mt-0.5 block truncate text-[0.55rem] text-neutral-600 sm:text-[0.65rem] lg:text-xs">
          {item.note}
        </span>
      </span>
    </button>
  )
}
