// AllergenSheet.jsx

import { useEffect, useState } from 'react'

// Bottom sheet where the customer picks the allergens to be warned about.
// `options` are { id, name } rows from the allergens table, the same list vendors
// use. `initial` and `onSave` work with allergen ids.
export default function AllergenSheet({ open, options, initial, onClose, onSave }) {
  // Unmounting when closed resets the selection each time it opens.
  if (!open) return null
  return <SheetBody options={options} initial={initial} onClose={onClose} onSave={onSave} />
}

function SheetBody({ options, initial, onClose, onSave }) {
  const [selected, setSelected] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const toggle = (id) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      await onSave(selected)
    } catch (err) {
      console.error(err)
      setError("We couldn't save your allergens. Check your connection and try again.")
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="allergen-sheet-title"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-lto-cream px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-3xl"
      >
        <h2 id="allergen-sheet-title" className="font-sans text-2xl font-bold text-lto-primary-ink">
          Your Allergens
        </h2>
        <p className="mt-1 mb-4 text-sm text-neutral-600">
          Dishes that contain these will show a warning while you browse. Leave everything unselected if you have none.
        </p>

        {options.length === 0 ? (
          <p className="mb-4 text-sm text-neutral-500">We couldn’t load the allergen list. Close this and try again.</p>
        ) : (
          <ul className="mb-5 flex flex-wrap gap-2.5">
            {options.map(({ id, name }) => {
              const on = selected.includes(id)
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(id)}
                    className={`rounded-full border-[1.5px] border-lto-primary-line px-4 py-2 text-sm font-semibold transition ${
                      on ? 'bg-lto-primary text-lto-on-primary' : 'bg-transparent text-lto-primary-ink hover:bg-lto-primary-soft'
                    }`}
                  >
                    {name}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {error && (
          <p role="alert" className="mb-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border-[1.5px] border-lto-primary-line px-4 py-3 text-base font-bold text-lto-primary-ink hover:bg-lto-primary-soft"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || options.length === 0}
            className="flex-1 rounded-xl bg-lto-primary px-4 py-3 text-base font-bold text-lto-on-primary shadow-sm hover:brightness-95 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}