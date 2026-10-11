import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { allergenIngredients, allergens } from '../../data/placeholderVendor.js'
import { CheckIcon, ChevronIcon, InfoIcon } from '../../components/vendor/Icons.jsx'
import ItemThumb from '../../components/vendor/ItemThumb.jsx'
import { useVendor } from '../../hooks/useVendor.js'
import { container } from '../../components/vendor/VendorPage.jsx'

// Ingredients of one menu item. Ticking an ingredient flags the allergen it
// carries, which customers see when ordering; allergens can also be
// toggled directly.
export default function ItemDetails() {
  const { itemId } = useParams()
  const navigate = useNavigate()
  const { menuItems, saveItem } = useVendor()
  const item = menuItems.find((candidate) => candidate.id === itemId)

  const [ingredients, setIngredients] = useState(item?.ingredients ?? '')
  const [checked, setChecked] = useState(() => new Set(item?.checkedIngredients))
  const [flagged, setFlagged] = useState(() => new Set(item?.allergens))
  const [showInfo, setShowInfo] = useState(false)

  if (!item) return <Navigate to="/vendor/menu" replace />

  function toggleIngredient({ id, allergen }) {
    const isChecked = !checked.has(id)
    setChecked((current) => toggled(current, id, isChecked))
    setFlagged((current) => toggled(current, allergen, isChecked))
  }

  function handleSave() {
    saveItem({ ...item, ingredients, checkedIngredients: [...checked], allergens: [...flagged] })
    navigate(`/vendor/menu/${item.id}`)
  }

  return (
    <div className={`${container} pt-[max(1rem,env(safe-area-inset-top))] lg:pt-10`}>
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
        <div className="relative lg:sticky lg:top-10">
          <div className="absolute inset-x-0 top-0 z-10 flex justify-between p-2">
            <Link
              to={`/vendor/menu/${item.id}`}
              aria-label="Back"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-lto-cream/80 text-lto-orange hover:bg-white"
            >
              <ChevronIcon direction="left" className="h-6 w-6" />
            </Link>
            <button
              type="button"
              onClick={() => setShowInfo((open) => !open)}
              aria-label="About allergens"
              aria-expanded={showInfo}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-lto-cream/80 text-lto-orange hover:bg-white"
            >
              <InfoIcon className="h-7 w-7" />
            </button>
          </div>
          <ItemThumb item={item} className="aspect-[4/3] w-full rounded-3xl lg:aspect-square" />
          {showInfo && (
            <p className="absolute top-14 right-2 z-10 max-w-64 rounded-xl bg-white p-3 text-xs text-neutral-600 shadow-lg">
              Tick the ingredients this dish actually uses. Their allergens are flagged automatically and shown to customers
              when they order.
            </p>
          )}
        </div>

        <div className="-mt-8 rounded-t-3xl bg-white px-5 pt-6 pb-6 shadow-sm lg:mt-0 lg:rounded-3xl lg:p-8">
          <h1 className="font-sans text-3xl leading-tight font-bold tracking-normal text-lto-black sm:text-4xl">{item.name}</h1>
          <p className="mt-1 flex gap-6 text-sm text-neutral-500">
            <span>SKU: {item.sku}</span>
            <span>Stock: {item.stock}</span>
          </p>

          <hr className="my-4 border-neutral-200" />

          <label htmlFor="ingredients" className="block font-display text-3xl tracking-wider text-lto-black uppercase">
            Ingredients
          </label>
          <textarea
            id="ingredients"
            rows={3}
            value={ingredients}
            onChange={(event) => setIngredients(event.target.value)}
            className="mt-1 w-full resize-y rounded-xl border-[1.5px] border-transparent bg-transparent text-base text-lto-black hover:border-neutral-200 focus:border-lto-orange focus:px-3 focus:outline-none"
          />

          <div className="mt-4 grid gap-5 sm:grid-cols-[auto_1fr]">
            <fieldset>
              <legend className="mb-2 text-xs font-semibold text-neutral-500 uppercase">Ingredients used</legend>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-1">
                {allergenIngredients.map((ingredient) => (
                  <li key={ingredient.id}>
                    <label className="flex cursor-pointer items-center gap-3 font-semibold text-lto-black">
                      <input
                        type="checkbox"
                        checked={checked.has(ingredient.id)}
                        onChange={() => toggleIngredient(ingredient)}
                        className="peer sr-only"
                      />
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-lto-orange text-white peer-checked:bg-lto-orange peer-focus-visible:ring-2 peer-focus-visible:ring-lto-orange/40">
                        <CheckIcon className="h-3 w-3" />
                      </span>
                      {ingredient.label}
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-xs font-semibold text-neutral-500 uppercase">Allergens shown to customers</legend>
              <div className="flex flex-wrap gap-2">
                {allergens.map(({ id, label }) => {
                  const isFlagged = flagged.has(id)
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFlagged((current) => toggled(current, id, !isFlagged))}
                      aria-pressed={isFlagged}
                      className={`rounded-lg border-[1.5px] px-4 py-1.5 text-sm font-semibold transition ${
                        isFlagged
                          ? 'border-lto-orange bg-lto-orange text-white'
                          : 'border-neutral-300 bg-white text-neutral-500 hover:border-lto-orange'
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-8 flex gap-3">
            <Link
              to={`/vendor/menu/${item.id}`}
              className="flex-1 rounded-full border-[1.5px] border-lto-orange px-4 py-3 text-center text-lg font-semibold text-lto-orange hover:bg-lto-peach"
            >
              Cancel
            </Link>
            <button
              type="button"
              onClick={handleSave}
              className="flex-[1.5] rounded-full bg-lto-orange px-4 py-3 text-lg font-bold text-white uppercase shadow-md hover:brightness-95"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function toggled(set, value, on) {
  const next = new Set(set)
  if (on) next.add(value)
  else next.delete(value)
  return next
}
