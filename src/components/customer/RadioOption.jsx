// One selectable option row (circle + label + optional surcharge).
// Circles look the same for single- or multi-select; the parent decides.
export default function RadioOption({ label, surcharge, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className="flex w-full items-center gap-3 py-2 text-left"
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-lto-primary-line ${
          selected ? 'bg-lto-primary-ink' : 'bg-transparent'
        }`}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-white" />}
      </span>
      <span className="flex-1 text-sm font-medium text-lto-black lg:text-base">{label}</span>
      {surcharge !== undefined && (
        <span className="text-sm font-semibold text-lto-primary-ink lg:text-base">
          + ₱ {surcharge.toFixed(2)}
        </span>
      )}
    </button>
  )
}
