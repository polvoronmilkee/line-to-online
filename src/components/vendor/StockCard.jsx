import { Link } from 'react-router'
import ItemThumb from './ItemThumb.jsx'
import { statusLabels, stockStatus } from './stock.js'

const statusText = {
  available: 'text-lto-orange',
  low: 'text-red-700',
  unavailable: 'text-red-600',
}

// One item on the inventory and low stock pages: photo, SKU, an editable
// stock count and a button to commit it. `actionLabel` and `onAction`
// default to updating the stock; the low stock page swaps in "Restock now".
export default function StockCard({ item, stock, onStockChange, onAction, actionLabel = 'Update', highlight = false }) {
  const status = stockStatus(item)
  const isDirty = stock !== item.stock
  const actionEnabled = actionLabel !== 'Update' || isDirty

  return (
    <article
      className={`flex gap-3 rounded-xl border-[1.5px] p-3 shadow-sm sm:gap-4 sm:p-4 ${
        highlight ? 'border-lto-orange/60 bg-lto-peach' : status === 'unavailable' ? 'border-neutral-300 bg-lto-peach/60' : 'border-neutral-300 bg-white'
      }`}
    >
      <Link to={`/vendor/menu/${item.id}/details`} className="self-start">
        <ItemThumb item={item} className="h-16 w-16 sm:h-20 sm:w-20" />
      </Link>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-sans text-base font-bold tracking-normal text-lto-black sm:text-lg">{item.name}</h3>
        <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
          <p className="font-semibold text-neutral-600">SKU: {item.sku}</p>
          <p className="font-semibold text-neutral-600">
            Status: <span className={`block text-xs font-bold uppercase sm:inline ${statusText[status]}`}>[{statusLabels[status]}]</span>
          </p>

          <label className="flex flex-col">
            <span className="font-semibold text-neutral-600">Stock:</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={stock}
              onChange={(event) => onStockChange(Math.max(0, Number.parseInt(event.target.value, 10) || 0))}
              className={`mt-0.5 w-full rounded-lg border-[1.5px] bg-white px-3 py-1.5 text-neutral-600 focus:border-lto-orange focus:outline-none ${
                isDirty ? 'border-lto-orange' : 'border-neutral-400'
              }`}
            />
          </label>

          <div className="flex flex-col justify-end">
            {status === 'low' && <span className="text-[0.65rem] text-neutral-600">Maximum set: {item.maxStock}</span>}
            <button
              type="button"
              onClick={onAction}
              disabled={!actionEnabled}
              className="mt-0.5 rounded-lg bg-lto-orange px-3 py-2 text-xs font-bold tracking-wide text-white uppercase shadow-sm hover:brightness-95 disabled:bg-neutral-500"
            >
              {actionLabel}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
