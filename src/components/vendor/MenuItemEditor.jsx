import { useEffect, useId, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { checkPhoto } from '../../services/vendorService.js'
import { useImageCrop } from '../../hooks/useImageCrop.jsx'
import { ChevronIcon, InfoIcon, TrashIcon, UploadIcon } from './Icons.jsx'
import ItemThumb from './ItemThumb.jsx'
import { useVendor } from '../../hooks/useVendor.js'

const MAX_DESCRIPTION = 250

const inputClasses =
  'w-full rounded-xl border-[1.5px] border-lto-primary-line/60 bg-lto-primary-soft px-4 py-2.5 text-lto-black focus:border-lto-primary-line focus:ring-2 focus:ring-lto-primary-line/20 focus:outline-none'

const blankItem = (categories) => ({
  name: '',
  description: '',
  categoryId: categories[0]?.id ?? '',
  price: '',
  prepMinutes: 10,
  stock: 0,
  lowStockThreshold: 5,
  isAvailable: true,
  imageUrl: null,
})

// Edit form for one menu item, or a blank one when `item` is null.
export default function MenuItemEditor({ item }) {
  const navigate = useNavigate()
  const { categories, saveItem, removeItem, uploadImage } = useVendor()
  const [draft, setDraft] = useState(() => item ?? blankItem(categories))
  const [photo, setPhoto] = useState(null) // { file, url } once a new photo is picked
  const cropper = useImageCrop()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null) // 'saving' | 'removing' | null
  const isNew = !item

  // Free the local preview URL.
  useEffect(() => () => photo && URL.revokeObjectURL(photo.url), [photo])

  const set = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.value }))

  function pickImage(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    const problem = cropper.open(file, 'dish', (cropped) => {
      const tooBig = checkPhoto(cropped)
      if (tooBig) return setError(tooBig)
      setPhoto({ file: cropped, url: URL.createObjectURL(cropped) })
    })
    setError(problem)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const name = draft.name.trim()
    if (!name) return setError('Enter the item name.')
    // maxLength stops typing past the limit, but an older description may already be longer.
    if (draft.description.trim().length > MAX_DESCRIPTION) return setError(`Shorten the description to ${MAX_DESCRIPTION} characters.`)
    setBusy('saving')
    setError('')
    try {
      const imageUrl = photo ? await uploadImage('menu', photo.file) : draft.imageUrl
      const values = {
        name,
        description: draft.description.trim(),
        categoryId: draft.categoryId || null,
        price: Number(draft.price) || 0,
        // The database allows 1 to 240 minutes.
        prepMinutes: Math.min(240, Math.max(1, Number.parseInt(draft.prepMinutes, 10) || 1)),
        stock: Math.max(0, Number.parseInt(draft.stock, 10) || 0),
        lowStockThreshold: Math.max(0, Number.parseInt(draft.lowStockThreshold, 10) || 0),
        isAvailable: draft.isAvailable,
        imageUrl,
      }
      // For an existing item, send only what the vendor changed here, so stock
      // or availability changed elsewhere (another page, a customer's order)
      // since the form opened isn't overwritten with the old value.
      const changes = isNew ? values : Object.fromEntries(Object.entries(values).filter(([field, value]) => value !== item[field]))
      if (changes.description === '') changes.description = null
      await saveItem({ id: item?.id, ...changes })
      navigate('/vendor/menu')
    } catch (err) {
      console.error(err)
      setError("We couldn't save this item. Check your connection and try again.")
      setBusy(null)
    }
  }

  async function handleRemove() {
    if (!window.confirm(`Remove ${item.name} from your menu? Customers will no longer see it.`)) return
    setBusy('removing')
    setError('')
    try {
      await removeItem(item.id)
      navigate('/vendor/menu')
    } catch (err) {
      console.error(err)
      setError("We couldn't remove this item. Try again.")
      setBusy(null)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-lto-surface p-4 shadow-sm sm:p-6">
      <Link to="/vendor/menu" className="mb-3 flex items-center gap-1 text-sm font-semibold text-lto-primary-ink lg:hidden">
        <ChevronIcon direction="left" className="h-4 w-4" />
        Back to menu
      </Link>
      <p className="-mx-4 -mt-1 mb-4 bg-lto-black px-4 py-2 text-sm font-bold tracking-wide text-lto-cream uppercase sm:-mx-6 sm:px-6">
        {isNew ? 'New Item' : 'Edit Item'}
      </p>
      <h2 className="font-sans text-2xl font-bold tracking-normal text-lto-black sm:text-3xl">
        {isNew ? 'Add a Menu Item' : `Edit ${item.name}`}
      </h2>

      <div className="mt-4 grid gap-4">
        <Field label="Item Name">
          {(id) => <input id={id} required maxLength={60} value={draft.name} onChange={set('name')} className={inputClasses} />}
        </Field>

        <Field
          label="Description"
          hint={`Shown on your dish card and details page, up to ${MAX_DESCRIPTION} characters. Customers see the first two lines on the card, so put the most important details first.`}
        >
          {(id) => (
            <>
              <textarea
                id={id}
                rows={4}
                maxLength={MAX_DESCRIPTION}
                aria-describedby={`${id}-count`}
                value={draft.description}
                onChange={set('description')}
                className={`${inputClasses} resize-y border-neutral-400 bg-lto-surface text-sm`}
              />
              <CharacterCount id={`${id}-count`} length={draft.description.length} max={MAX_DESCRIPTION} />
            </>
          )}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category">
            {(id) => (
              <select id={id} value={draft.categoryId ?? ''} onChange={set('categoryId')} className={`${inputClasses} border-neutral-300 bg-neutral-100`}>
                {categories.map(({ id: categoryId, name }) => (
                  <option key={categoryId} value={categoryId}>
                    {name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Price">
            {(id) => (
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-neutral-500">₱</span>
                <input
                  id={id}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  required
                  value={draft.price}
                  onChange={set('price')}
                  className={`${inputClasses} border-neutral-300 bg-lto-surface pl-8`}
                />
              </div>
            )}
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <NumberField label="Stock" value={draft.stock} onChange={set('stock')} />
          <NumberField
            label={<span className="text-[#ff6254]">Low stock at</span>}
            hint="When stock drops to this number or below, the item is flagged as running low so you know it's time to restock."
            value={draft.lowStockThreshold}
            onChange={set('lowStockThreshold')}
          />
          <NumberField label="Prep (mins)" value={draft.prepMinutes} onChange={set('prepMinutes')} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border-[1.5px] border-neutral-200 px-4 py-3">
            <span>
              <span className="block text-lg font-bold text-neutral-600">Available</span>
              <span className="block text-xs text-neutral-500">Turn off to hide it from ordering</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={draft.isAvailable}
              onChange={(event) => setDraft((current) => ({ ...current, isAvailable: event.target.checked }))}
              className="h-6 w-6 accent-lto-primary-ink"
            />
          </label>

          <div>
            <p className="mb-1.5 text-lg font-bold text-neutral-600">Item Image</p>
            <div className="flex items-center gap-3">
              <ItemThumb item={{ imageUrl: photo?.url ?? draft.imageUrl }} className="h-20 w-20" />
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-[1.5px] border-neutral-300 bg-neutral-100 text-center text-xs text-neutral-500 hover:border-lto-primary-line hover:text-lto-primary-ink">
                <UploadIcon className="h-5 w-5" />
                {draft.imageUrl || photo ? 'Change Image' : 'Add Image'}
                <input type="file" accept="image/*" onChange={pickImage} className="sr-only" />
              </label>
            </div>
          </div>
        </div>

        {!isNew && (
          <Link
            to={`/vendor/menu/${item.id}/details`}
            className="flex items-center justify-between rounded-xl border-[1.5px] border-neutral-200 px-4 py-3 text-sm font-semibold text-lto-black hover:border-lto-primary-line"
          >
            Ingredients &amp; allergens
            <span className="flex items-center gap-2 text-xs font-normal text-neutral-500">
              {item.allergenFree ? 'Allergen-free' : `${item.allergenIds.length} allergens`}
              <ChevronIcon className="h-4 w-4 text-lto-primary-ink" />
            </span>
          </Link>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => navigate('/vendor/menu')}
          className="flex-1 rounded-xl border-[1.5px] border-neutral-500 px-4 py-3 text-lg font-bold text-neutral-700 hover:bg-neutral-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy !== null}
          className="flex-[1.5] rounded-xl bg-lto-primary px-4 py-3 text-lg font-bold text-lto-on-primary shadow-sm hover:brightness-95 disabled:opacity-60"
        >
          {busy === 'saving' ? 'Saving…' : isNew ? 'Add Item' : 'Save Changes'}
        </button>
      </div>

      {!isNew && (
        <button
          type="button"
          onClick={handleRemove}
          disabled={busy !== null}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
        >
          <TrashIcon className="h-4 w-4" />
          {busy === 'removing' ? 'Removing…' : 'Remove from menu'}
        </button>
      )}
      {cropper.element}
    </form>
  )
}

function Field({ label, hint, children }) {
  const id = useId()
  return (
    <div className="relative flex flex-col">
      <div className="mb-1.5 flex-1">
        <label htmlFor={id} className="text-base font-bold text-neutral-600 sm:text-lg">
          {label}
        </label>
        {hint && <Hint text={hint} />}
      </div>
      {children(id)}
    </div>
  )
}

// "120/250" under a text box. Uses the theme accent near the limit and red at or past it.
function CharacterCount({ id, length, max }) {
  const color = length >= max ? 'font-semibold text-lto-red-warning' : length >= max * 0.9 ? 'text-lto-primary-ink' : 'text-neutral-500'
  return (
    <p id={id} aria-live="polite" className="mt-1 flex justify-between gap-2 text-xs">
      <span className="text-lto-red-warning">{length > max && `${length - max} over the limit`}</span>
      <span className={color}>
        {length}/{max}
      </span>
    </p>
  )
}

// Opens on hover, or on tap for touch screens where hover doesn't exist.
function Hint({ text }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span className="group">
      <button
        type="button"
        aria-label="What does this mean?"
        aria-describedby={id}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
        className="ml-1 inline-flex align-middle text-neutral-400 hover:text-lto-primary-ink focus-visible:text-lto-primary-ink"
      >
        <InfoIcon className="h-4 w-4" />
      </button>
      <span
        id={id}
        role="tooltip"
        className={`absolute top-full right-0 z-10 mt-1 w-56 rounded-lg bg-lto-black px-3 py-2 text-xs text-lto-cream shadow-lg sm:right-auto sm:left-0 ${open ? 'block' : 'hidden group-hover:block'}`}
      >
        {text}
      </span>
    </span>
  )
}

function NumberField({ label, hint, value, onChange }) {
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min="0"
          step="1"
          required
          value={value}
          onChange={onChange}
          className={`${inputClasses} border-neutral-300 bg-lto-surface`}
        />
      )}
    </Field>
  )
}
