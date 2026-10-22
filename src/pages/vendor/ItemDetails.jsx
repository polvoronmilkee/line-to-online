import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { CheckIcon, ChevronIcon, InfoIcon } from '../../components/vendor/Icons.jsx'
import ItemThumb from '../../components/vendor/ItemThumb.jsx'
import { useVendor } from '../../hooks/useVendor.js'
import { container } from '../../components/vendor/VendorPage.jsx'

// Words in an ingredient list that point to each allergen, keyed by the
// allergen's name in the database. Names without an entry match themselves.
const allergenKeywords = {
  Peanuts: ['peanut'],
  'Tree Nuts': ['almond', 'cashew', 'walnut', 'pecan', 'pistachio', 'hazelnut', 'macadamia'],
  Milk: ['milk', 'cheese', 'butter', 'cream', 'mozzarella', 'parmesan', 'yogurt', 'dairy'],
  Egg: ['egg'],
  Fish: ['fish', 'anchov', 'tuna', 'salmon', 'tilapia', 'bangus', 'patis', 'bagoong'],
  Shellfish: ['shrimp', 'prawn', 'crab', 'lobster', 'squid', 'mussel', 'clam', 'oyster', 'hipon'],
  Soy: ['soy', 'tofu', 'toyo', 'miso'],
  Wheat: ['wheat', 'flour', 'bread', 'noodle', 'pasta', 'breadcrumb'],
  Sesame: ['sesame'],
  Garlic: ['garlic', 'bawang'],
  Mushroom: ['mushroom'],
}

function detectAllergens(allergens, ingredients) {
  const text = ingredients.toLowerCase()
  return allergens
    .filter(({ name }) => (allergenKeywords[name] ?? [name.toLowerCase()]).some((word) => text.includes(word)))
    .map(({ id }) => id)
}

// Ingredients of one menu item and the allergens customers see when they
// order it. Saved to the item and its menu_item_allergens rows.
export default function ItemDetails() {
  const { itemId } = useParams()
  const navigate = useNavigate()
  const { menuItems, allergens, saveItem } = useVendor()
  const item = menuItems.find((candidate) => candidate.id === itemId)

  const [ingredients, setIngredients] = useState(item?.ingredients ?? '')
  const [flagged, setFlagged] = useState(() => new Set(item?.allergenIds))
  const [allergenFree, setAllergenFree] = useState(item?.allergenFree ?? false)
  const [showInfo, setShowInfo] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  if (!item) return <Navigate to="/vendor/menu" replace />

  function toggleAllergen(id) {
    setFlagged((current) => toggled(current, id, !current.has(id)))
    setAllergenFree(false)
  }

  function detect() {
    const found = detectAllergens(allergens, ingredients)
    setFlagged((current) => new Set([...current, ...found]))
    if (found.length) setAllergenFree(false)
  }

  function markAllergenFree(on) {
    setAllergenFree(on)
    if (on) setFlagged(new Set())
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      await saveItem({
        id: item.id,
        ingredients: ingredients.trim() || null,
        allergenFree,
        allergenIds: allergenFree ? [] : [...flagged],
      })
      navigate(`/vendor/menu/${item.id}`)
    } catch (err) {
      console.error(err)
      setError("We couldn't save these details. Check your connection and try again.")
      setSaving(false)
    }
  }

  return (
    <div className={`${container} pt-[max(1rem,env(safe-area-inset-top))] lg:pt-10`}>
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
        <div className="relative lg:sticky lg:top-10">
          <div className="absolute inset-x-0 top-0 z-10 flex justify-between p-2">
            <Link
              to={`/vendor/menu/${item.id}`}
              aria-label="Back"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-lto-cream/80 text-lto-primary-ink hover:bg-lto-surface"
            >
              <ChevronIcon direction="left" className="h-6 w-6" />
            </Link>
            <button
              type="button"
              onClick={() => setShowInfo((open) => !open)}
              aria-label="About allergens"
              aria-expanded={showInfo}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-lto-cream/80 text-lto-primary-ink hover:bg-lto-surface"
            >
              <InfoIcon className="h-7 w-7" />
            </button>
          </div>
          <ItemThumb item={item} className="aspect-[4/3] w-full rounded-3xl lg:aspect-square" />
          {showInfo && (
            <p className="absolute top-14 right-2 z-10 max-w-64 rounded-xl bg-lto-surface p-3 text-xs text-neutral-600 shadow-lg">
              Flag every allergen this dish contains. Customers see them when they order.
            </p>
          )}
        </div>

        <div className="-mt-8 rounded-t-3xl bg-lto-surface px-5 pt-6 pb-6 shadow-sm lg:mt-0 lg:rounded-3xl lg:p-8">
          <h1 className="font-sans text-3xl leading-tight font-bold tracking-normal text-lto-black sm:text-4xl">{item.name}</h1>
          <p className="mt-1 flex gap-6 text-sm text-neutral-500">
            <span>Stock: {item.stock}</span>
            <span>Prep: {item.prepMinutes} mins</span>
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
            placeholder="e.g. Chicken, Egg, Flour, Soy sauce, Garlic"
            className="mt-1 w-full resize-y rounded-xl border-[1.5px] border-neutral-200 bg-transparent px-3 py-2 text-base text-lto-black focus:border-lto-primary-line focus:outline-none"
          />

          <fieldset className="mt-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <legend className="text-xs font-semibold text-neutral-500 uppercase">Allergens shown to customers</legend>
              <button
                type="button"
                onClick={detect}
                disabled={!ingredients.trim()}
                className="text-xs font-semibold text-lto-primary-ink underline disabled:text-neutral-400 disabled:no-underline"
              >
                Detect from ingredients
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {allergens.map(({ id, name }) => {
                const isFlagged = flagged.has(id)
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleAllergen(id)}
                    aria-pressed={isFlagged}
                    className={`rounded-lg border-[1.5px] px-4 py-1.5 text-sm font-semibold transition ${
                      isFlagged
                        ? 'border-lto-primary-line bg-lto-primary text-lto-on-primary'
                        : 'border-neutral-300 bg-lto-surface text-neutral-500 hover:border-lto-primary-line'
                    }`}
                  >
                    {name}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className="mt-5 flex cursor-pointer items-center gap-3 font-semibold text-lto-black">
            <input
              type="checkbox"
              checked={allergenFree}
              onChange={(event) => markAllergenFree(event.target.checked)}
              className="peer sr-only"
            />
            <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-lto-primary-line text-transparent peer-checked:bg-lto-primary peer-checked:text-lto-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-lto-primary-line/40">
              <CheckIcon className="h-3 w-3" />
            </span>
            This item is allergen-free
          </label>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-8 flex gap-3">
            <Link
              to={`/vendor/menu/${item.id}`}
              className="flex-1 rounded-full border-[1.5px] border-lto-primary-line px-4 py-3 text-center text-lg font-semibold text-lto-primary-ink hover:bg-lto-primary-soft"
            >
              Cancel
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex-[1.5] rounded-full bg-lto-primary px-4 py-3 text-lg font-bold text-lto-on-primary uppercase shadow-md hover:brightness-95 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Changes'}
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
