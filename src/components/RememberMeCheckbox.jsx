export default function RememberMeCheckbox({ checked, onChange, className = '' }) {
  return (
    <label className={`flex cursor-pointer items-center gap-1.5 text-xs text-lto-primary-ink sm:text-sm ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 cursor-pointer appearance-none rounded-full border-[1.5px] border-lto-primary-line checked:bg-lto-primary-ink checked:shadow-[inset_0_0_0_3px_var(--color-lto-cream)]"
      />
      Remember me?
    </label>
  )
}
