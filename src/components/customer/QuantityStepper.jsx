// Circular − / count / + control used in the add-to-cart bar.
// The count is clamped between min and max.
export default function QuantityStepper({ quantity, min = 1, max, onDecrease, onIncrease }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-lto-primary-soft text-lg leading-none font-bold text-lto-primary-ink disabled:opacity-40"
      >
        −
      </button>
      <span className="min-w-6 text-center text-base font-bold text-lto-black lg:text-lg">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-lto-primary-soft text-lg leading-none font-bold text-lto-primary-ink disabled:opacity-40"
      >
        +
      </button>
    </div>
  )
}
