import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { menuCategories } from '../../data/placeholderVendor.js'
import { ChevronIcon, CloseIcon, PlusIcon, UploadIcon } from './Icons.jsx'
import ItemThumb from './ItemThumb.jsx'
import { useVendor } from '../../hooks/useVendor.js'

const inputClasses =
  'w-full rounded-xl border-[1.5px] border-lto-orange/60 bg-lto-peach px-4 py-2.5 text-lto-black focus:border-lto-orange focus:ring-2 focus:ring-lto-orange/20 focus:outline-none'

function blankItem(menuItems) {
  const lastSku = Math.max(200, ...menuItems.map((item) => Number(item.sku.split('-')[1]) || 0))
  const sku = `FB-${lastSku + 1}`
  return {
    id: sku.toLowerCase(),
    sku,
    name: '',
    category: menuCategories[0],
    price: 0,
    stock: 0,
    maxStock: 20,
    isAvailable: true,
    description: '',
    ingredients: '',
    addOns: [],
    checkedIngredients: [],
    allergens: [],
  }
}

// Edit form for one menu item, or a blank one when `item` is null.
export default function MenuItemEditor({ item }) {
  const navigate = useNavigate()
  const { menuItems, saveItem } = useVendor()
  const [draft, setDraft] = useState(() => item ?? blankItem(menuItems))
  const [newAddOn, setNewAddOn] = useState(null) // null while the add-on input is closed
  const isNew = !item

  const set = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.value }))

  function addAddOn(event) {
    event.preventDefault()
    const name = newAddOn.trim()
    if (name && !draft.addOns.includes(name)) setDraft((current) => ({ ...current, addOns: [...current.addOns, name] }))
    setNewAddOn(null)
  }

  function removeAddOn(name) {
    setDraft((current) => ({ ...current, addOns: current.addOns.filter((addOn) => addOn !== name) }))
  }

  function pickImage(event) {
    const file = event.target.files[0]
    // Local preview only; uploading to storage comes with the Supabase backend.
    if (file) setDraft((current) => ({ ...current, imageUrl: URL.createObjectURL(file) }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    saveItem({ ...draft, name: draft.name.trim(), price: Number(draft.price) || 0 })
    navigate('/vendor/menu')
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <Link to="/vendor/menu" className="mb-3 flex items-center gap-1 text-sm font-semibold text-lto-orange lg:hidden">
        <ChevronIcon direction="left" className="h-4 w-4" />
        Back to menu
      </Link>
      <p className="-mx-4 -mt-1 mb-4 bg-lto-black px-4 py-2 text-sm font-bold tracking-wide text-white uppercase sm:-mx-6 sm:px-6">
        {isNew ? 'New Item' : 'Edit Item'}
      </p>
      <h2 className="font-sans text-2xl font-bold tracking-normal text-lto-black sm:text-3xl">
        {isNew ? 'Add a Menu Item' : `Edit ${item.name}`}
      </h2>

      <div className="mt-4 grid gap-4">
        <Field label="Item Name">
          {(id) => <input id={id} required value={draft.name} onChange={set('name')} className={inputClasses} />}
        </Field>

        <Field label="Description">
          {(id) => (
            <textarea
              id={id}
              rows={4}
              value={draft.description}
              onChange={set('description')}
              className={`${inputClasses} resize-y border-neutral-400 bg-white text-sm`}
            />
          )}
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Category">
            {(id) => (
              <select id={id} value={draft.category} onChange={set('category')} className={`${inputClasses} border-neutral-300 bg-neutral-100`}>
                {menuCategories.map((name) => (
                  <option key={name}>{name}</option>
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
                  className={`${inputClasses} border-neutral-300 bg-white pl-8`}
                />
              </div>
            )}
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <fieldset>
            <legend className="mb-1.5 text-lg font-bold text-neutral-600">Add On</legend>
            <div className="flex min-h-14 flex-wrap items-center gap-2 rounded-xl border-[1.5px] border-dashed border-neutral-300 p-2">
              {draft.addOns.map((name) => (
                <span key={name} className="flex items-center gap-1 rounded-full border border-lto-orange/60 bg-lto-peach py-1 pr-1 pl-3 text-sm text-lto-black">
                  + {name}
                  <button
                    type="button"
                    onClick={() => removeAddOn(name)}
                    aria-label={`Remove ${name}`}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-neutral-500 hover:bg-white hover:text-red-600"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
              {newAddOn === null ? (
                <button
                  type="button"
                  onClick={() => setNewAddOn('')}
                  aria-label="Add an add-on"
                  className="flex h-8 w-10 items-center justify-center rounded-full border border-lto-orange/60 bg-lto-peach text-lto-black hover:bg-white"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              ) : (
                <input
                  autoFocus
                  value={newAddOn}
                  onChange={(event) => setNewAddOn(event.target.value)}
                  onBlur={addAddOn}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') addAddOn(event)
                    if (event.key === 'Escape') setNewAddOn(null)
                  }}
                  placeholder="Add-on name"
                  className="w-32 rounded-full border border-lto-orange bg-white px-3 py-1 text-sm focus:outline-none"
                />
              )}
            </div>
          </fieldset>

          <div>
            <p className="mb-1.5 text-lg font-bold text-neutral-600">Item Image</p>
            <div className="flex items-center gap-3">
              <ItemThumb item={draft} className="h-20 w-20" />
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-[1.5px] border-neutral-300 bg-neutral-100 text-center text-xs text-neutral-500 hover:border-lto-orange hover:text-lto-orange">
                <UploadIcon className="h-5 w-5" />
                Update Image
                <input type="file" accept="image/*" onChange={pickImage} className="sr-only" />
              </label>
            </div>
          </div>
        </div>

        {!isNew && (
          <Link
            to={`/vendor/menu/${item.id}/details`}
            className="flex items-center justify-between rounded-xl border-[1.5px] border-neutral-200 px-4 py-3 text-sm font-semibold text-lto-black hover:border-lto-orange"
          >
            Ingredients &amp; allergens
            <ChevronIcon className="h-4 w-4 text-lto-orange" />
          </Link>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => navigate('/vendor/menu')}
          className="flex-1 rounded-xl border-[1.5px] border-neutral-500 px-4 py-3 text-lg font-bold text-neutral-700 hover:bg-neutral-100"
        >
          Cancel
        </button>
        <button type="submit" className="flex-[1.5] rounded-xl bg-lto-orange px-4 py-3 text-lg font-bold text-white shadow-sm hover:brightness-95">
          {isNew ? 'Add Item' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}

function Field({ label, children }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-lg font-bold text-neutral-600">
        {label}
      </label>
      {children(id)}
    </div>
  )
}
