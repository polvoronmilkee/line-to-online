import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ImagePlus } from 'lucide-react'
import VendorHeader from '../../components/vendor/VendorHeader.jsx'
import { useSession } from '../../hooks/useSession.js'
import {
  MAX_PHOTO_MB,
  checkMenuPhoto,
  createMenuItem,
  getMenuItem,
  getMyStall,
  listAllergens,
  listCategories,
  removeMenuItem,
  setMenuItemAllergens,
  updateMenuItem,
  uploadMenuPhoto,
} from '../../services/menuService.js'

const PRICE = /^\d{1,5}(\.\d{1,2})?$/
const REQUIRED = 'This field is required'
const EMPTY = {
  name: '',
  description: '',
  ingredients: '',
  categoryId: '',
  price: '',
  prepMinutes: '10',
  allergenIds: [],
  allergenFree: false,
  isAvailable: true,
}

const inputCls = 'mt-1 w-full rounded-xl border bg-white px-3 text-base font-normal'
const borderCls = (error) => (error ? 'border-red-500' : 'border-neutral-300')

function validate(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = REQUIRED
  if (!form.categoryId) errors.categoryId = REQUIRED
  if (!form.price.trim()) errors.price = REQUIRED
  else if (!PRICE.test(form.price.trim()) || Number(form.price) <= 0)
    errors.price = 'Enter a price like 150 or 149.50'
  const prep = Number(form.prepMinutes)
  if (!form.prepMinutes.trim()) errors.prepMinutes = REQUIRED
  else if (!Number.isInteger(prep) || prep < 1 || prep > 240)
    errors.prepMinutes = 'Enter whole minutes from 1 to 240'
  // Required so an item never looks allergen-free just because it wasn't filled in.
  if (!form.allergenFree && form.allergenIds.length === 0) errors.allergens = 'Select the allergens, or None'
  return errors
}

// Add a new menu item (/vendor/menu/new) or edit or remove one (/vendor/menu/:id).
export default function MenuItemForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isNew = !id
  const { user } = useSession()
  const photoInput = useRef(null)

  const [stallId, setStallId] = useState(null)
  const [categories, setCategories] = useState([])
  const [allergens, setAllergens] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [originalName, setOriginalName] = useState('')
  const [photo, setPhoto] = useState({ file: null, url: null })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [status, setStatus] = useState('loading') // loading | ready | missing | error
  const [saving, setSaving] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const stall = await getMyStall(user.id)
        if (!stall) return navigate('/vendor/setup', { replace: true })
        const [cats, allergenList, item] = await Promise.all([
          listCategories(),
          listAllergens(),
          isNew ? null : getMenuItem(id),
        ])
        if (!active) return
        setStallId(stall.id)
        setCategories(cats)
        setAllergens(allergenList)
        if (!isNew) {
          if (!item) return setStatus('missing')
          setForm({
            name: item.name,
            description: item.description ?? '',
            ingredients: item.ingredients ?? '',
            categoryId: item.category_id ?? '',
            price: String(item.price),
            prepMinutes: String(item.prep_time_minutes),
            allergenIds: item.allergens.map((a) => a.allergen_id),
            allergenFree: item.allergen_free,
            isAvailable: item.is_available,
          })
          setOriginalName(item.name)
          setPhoto({ file: null, url: item.image_url })
        }
        setStatus('ready')
      } catch {
        if (active) setStatus('error')
      }
    })()
    return () => {
      active = false
    }
  }, [user.id, id, isNew, navigate])

  // Free the local preview when the photo changes or the page closes.
  useEffect(() => () => photo.file && URL.revokeObjectURL(photo.url), [photo])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((f) => ({ ...f, [name]: value }))
    setFieldErrors((errs) => ({ ...errs, [name]: undefined }))
  }

  // Picking an allergen clears None; picking None clears the allergens.
  function toggleAllergen(allergenId) {
    setForm((f) => ({
      ...f,
      allergenFree: false,
      allergenIds: f.allergenIds.includes(allergenId)
        ? f.allergenIds.filter((a) => a !== allergenId)
        : [...f.allergenIds, allergenId],
    }))
    setFieldErrors((errs) => ({ ...errs, allergens: undefined }))
  }

  function chooseNoAllergens() {
    setForm((f) => ({ ...f, allergenFree: !f.allergenFree, allergenIds: [] }))
    setFieldErrors((errs) => ({ ...errs, allergens: undefined }))
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const problem = checkMenuPhoto(file)
    setFieldErrors((errs) => ({ ...errs, photo: problem || undefined }))
    if (!problem) setPhoto({ file, url: URL.createObjectURL(file) })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const errors = validate(form)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setError('Fill in the missing information to save this item.')
      document.querySelector(`[name="${Object.keys(errors)[0]}"]`)?.focus()
      return
    }

    setSaving(true)
    try {
      const image_url = photo.file ? await uploadMenuPhoto(user.id, photo.file) : photo.url
      const fields = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        ingredients: form.ingredients.trim() || null,
        category_id: form.categoryId,
        price: Number(form.price),
        prep_time_minutes: Number(form.prepMinutes),
        image_url,
        allergen_free: form.allergenFree,
        is_available: form.isAvailable,
      }
      const itemId = isNew ? await createMenuItem(stallId, fields) : id
      if (!isNew) await updateMenuItem(id, fields)
      await setMenuItemAllergens(itemId, form.allergenIds)
      navigate('/vendor/menu', { replace: true })
    } catch {
      setError("We couldn't save this item. Check your connection and try again.")
      setSaving(false)
    }
  }

  async function handleRemove() {
    setSaving(true)
    try {
      await removeMenuItem(id)
      navigate('/vendor/menu', { replace: true })
    } catch {
      setError("We couldn't remove this item. Check your connection and try again.")
      setConfirmRemove(false)
      setSaving(false)
    }
  }

  const title = isNew ? 'ADD NEW ITEM' : 'EDIT ITEM'

  if (status !== 'ready') {
    return (
      <div className="min-h-dvh bg-[#FBF8F0] text-neutral-700">
        <VendorHeader title={title} backTo="/vendor/menu" backLabel="Menu" />
        <main className="mx-auto max-w-5xl px-5 md:px-10">
          {status === 'loading' && <div className="mt-6 h-96 animate-pulse rounded-2xl bg-neutral-200" />}
          {status !== 'loading' && (
            <div className="mt-10 flex flex-col items-center gap-3 text-center">
              <p>
                {status === 'missing'
                  ? 'This item was removed or doesn’t exist.'
                  : 'We couldn’t load this item.'}
              </p>
              <Link to="/vendor/menu" className="flex h-11 items-center rounded-xl bg-[#C2571A] px-5 text-sm font-medium text-white">
                Back to menu
              </Link>
            </div>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[#FBF8F0] pb-12 text-neutral-700">
      <VendorHeader title={title} backTo="/vendor/menu" backLabel="Menu" />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mx-auto mt-6 grid max-w-5xl gap-6 px-5 md:grid-cols-[1fr_2fr] md:items-start md:gap-10 md:px-10"
      >
        {!isNew && <h2 className="font-sans text-2xl font-semibold tracking-normal md:col-span-2">Edit {originalName}</h2>}

        {/* Photo */}
        <div>
          <p className="text-sm font-medium">
            Item photo <span className="font-normal text-neutral-500">(optional)</span>
          </p>
          <button
            type="button"
            onClick={() => photoInput.current.click()}
            className={`mt-1 flex aspect-square w-full max-w-xs items-center justify-center overflow-hidden rounded-2xl border bg-white ${borderCls(fieldErrors.photo)}`}
          >
            {photo.url ? (
              <img src={photo.url} alt="Item photo" className="h-full w-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-2 text-sm text-neutral-500">
                <ImagePlus className="h-9 w-9" aria-hidden="true" />
                Upload photo
              </span>
            )}
          </button>
          <input ref={photoInput} type="file" accept="image/jpeg,image/png" hidden onChange={handlePhoto} />
          {photo.url && (
            <button type="button" onClick={() => photoInput.current.click()} className="mt-2 text-sm font-medium text-[#C2571A]">
              Change photo
            </button>
          )}
          <p className={`mt-1 text-xs ${fieldErrors.photo ? 'text-red-600' : 'text-neutral-500'}`}>
            {fieldErrors.photo || `JPG or PNG, under ${MAX_PHOTO_MB} MB`}
          </p>
        </div>

        <div className="space-y-4">
          <Field label="Item name" error={fieldErrors.name}>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={60}
              className={`${inputCls} h-12 ${borderCls(fieldErrors.name)}`}
            />
          </Field>

          <Field label="Description" optional error={fieldErrors.description}>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              maxLength={300}
              rows={4}
              className={`${inputCls} py-2 ${borderCls(fieldErrors.description)}`}
            />
          </Field>

          <Field label="Ingredients" optional error={fieldErrors.ingredients}>
            <textarea
              name="ingredients"
              value={form.ingredients}
              onChange={handleChange}
              maxLength={500}
              rows={3}
              placeholder="Chicken, Egg, Garlic, Soy sauce"
              className={`${inputCls} py-2 ${borderCls(fieldErrors.ingredients)}`}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Category" error={fieldErrors.categoryId}>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className={`${inputCls} h-12 ${borderCls(fieldErrors.categoryId)}`}
              >
                <option value="">Choose…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Price (₱)" error={fieldErrors.price}>
              <input
                name="price"
                value={form.price}
                onChange={handleChange}
                inputMode="decimal"
                placeholder="150.00"
                className={`${inputCls} h-12 ${borderCls(fieldErrors.price)}`}
              />
            </Field>
            <Field label="Prep time (mins)" error={fieldErrors.prepMinutes}>
              <input
                name="prepMinutes"
                value={form.prepMinutes}
                onChange={handleChange}
                inputMode="numeric"
                className={`${inputCls} h-12 ${borderCls(fieldErrors.prepMinutes)}`}
              />
            </Field>
          </div>

          <fieldset>
            <legend className="text-sm font-medium">Allergens</legend>
            <p className="text-xs text-neutral-500">Customers with these allergies will be warned.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {allergens.map((a) => (
                <Chip key={a.id} selected={form.allergenIds.includes(a.id)} onClick={() => toggleAllergen(a.id)}>
                  {a.name}
                </Chip>
              ))}
              <Chip name="allergens" selected={form.allergenFree} onClick={chooseNoAllergens}>
                None
              </Chip>
            </div>
            {fieldErrors.allergens && <p className="mt-1 text-xs text-red-600">{fieldErrors.allergens}</p>}
          </fieldset>

          <label className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-300 bg-white p-4">
            <span>
              <span className="block text-sm font-medium">Available to order</span>
              <span className="block text-xs text-neutral-500">
                Turn off to pause this dish without removing it.
              </span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={form.isAvailable}
              onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex h-8 w-14 shrink-0 items-center justify-start rounded-full bg-neutral-400 p-0.5 transition-colors peer-checked:justify-end peer-checked:bg-green-700 peer-focus-visible:ring-2 peer-focus-visible:ring-[#C2571A]"
            >
              <span className="h-7 w-7 rounded-full bg-white" />
            </span>
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <Link
              to="/vendor/menu"
              className="flex h-14 flex-1 items-center justify-center rounded-2xl border border-[#C2571A] text-base text-[#C2571A]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="h-14 flex-[2] rounded-2xl bg-[#C2571A] text-lg font-semibold text-white shadow-md disabled:opacity-60"
            >
              {saving ? 'Saving…' : isNew ? 'Add item' : 'Save changes'}
            </button>
          </div>

          {!isNew && (
            <div className="border-t border-neutral-200 pt-4">
              {confirmRemove ? (
                <div role="alertdialog" aria-label="Remove item" className="rounded-2xl border border-red-200 bg-red-50 p-4">
                  <p className="font-semibold text-lto-black">Remove {originalName}?</p>
                  <p className="mt-1 text-sm">Customers won&apos;t see it anymore. Past orders will still show it.</p>
                  <div className="mt-3 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(false)}
                      className="h-11 flex-1 rounded-xl border border-neutral-300 bg-white text-sm"
                    >
                      Keep it
                    </button>
                    <button
                      type="button"
                      onClick={handleRemove}
                      disabled={saving}
                      className="h-11 flex-1 rounded-xl bg-red-600 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmRemove(true)} className="text-sm font-medium text-red-600">
                  Remove item from menu
                </button>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  )
}

function Chip({ selected, onClick, name, children }) {
  return (
    <button
      type="button"
      name={name}
      aria-pressed={selected}
      onClick={onClick}
      className={`h-10 rounded-full border px-4 text-sm transition ${
        selected ? 'border-[#C2571A] bg-[#C2571A] text-white' : 'border-neutral-300 bg-white text-neutral-700'
      }`}
    >
      {children}
    </button>
  )
}

function Field({ label, optional, error, children }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {optional && <span className="font-normal text-neutral-500"> (optional)</span>}
      {children}
      {error && <span className="mt-1 block text-xs font-normal text-red-600">{error}</span>}
    </label>
  )
}
