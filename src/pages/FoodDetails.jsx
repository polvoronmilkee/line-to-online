import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import FoodImage from '../components/customer/FoodImage.jsx'
import { ChevronIcon, StarIcon } from '../components/customer/Icons.jsx'
import QuantityStepper from '../components/customer/QuantityStepper.jsx'
import RadioOption from '../components/customer/RadioOption.jsx'
import { DEFAULT_STALL_COLOR, StallLogo } from '../components/customer/StallCover.jsx'
import { useCart } from '../components/customer/cartContext.js'
import StockLabel from '../components/customer/StockLabel.jsx'
import { useFavoriteMenuItems } from '../hooks/useFavoriteMenuItems.js'
import { useSession } from '../hooks/useSession.js'
import { canOrder, getMenuItem, getStall, stockStatus, watchStallMenu } from '../services/customerService.js'
import { useAllergens } from '../components/customer/AllergenContext.js'
import { WarningIcon } from '../components/customer/Icons.jsx' // add to the existing Icons import

const UTENSIL_OPTIONS = ['No utensils', 'With utensils']

// Food details page: dish photo, ingredients, allergens, options and the
// add-to-cart bar. Stock updates live. Dine-in or take-out is chosen once
// per order at checkout, not per dish.
export default function FoodDetails() {
  const navigate = useNavigate()
  const { id, foodId } = useParams()
  const { user } = useSession()
  const { matchesFor } = useAllergens()
  const { favorites, toggleFavorite } = useFavoriteMenuItems(user.id)
  const [item, setItem] = useState(null)
  const [stall, setStall] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | missing | error

  const [quantity, setQuantity] = useState(1)
  const [utensils, setUtensils] = useState(null)
  const [note, setNote] = useState('')
  const [cartMessage, setCartMessage] = useState(null) // { error } or { added }
  const cart = useCart()

  const load = useCallback(async () => {
    try {
      const found = await getMenuItem(foodId)
      if (!found) return setStatus('missing')
      setItem(found)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [foodId])

  useEffect(() => {
    load()
  }, [load])

  // The stall card is extra, so the dish still shows if this fails.
  useEffect(() => {
    getStall(id)
      .then(setStall)
      .catch(() => setStall(null))
  }, [id])

  // Keep stock and price current while the page is open.
  useEffect(() => watchStallMenu(id, () => load()), [id, load])

  // Never let the quantity go above what's left.
  const maxQuantity = item ? Math.max(1, item.stock) : 1
  const shownQuantity = Math.min(quantity, maxQuantity)

  function addToCart() {
    if (!utensils) {
      setCartMessage({ error: 'Choose whether you need utensils.' })
      return
    }
    cart.add({
      menuItemId: item.id,
      stallId: item.stallId,
      stallName: stall?.name ?? '',
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl,
      prepMinutes: item.prepMinutes,
      quantity: shownQuantity,
      cutlery: utensils === 'With utensils',
      note,
    })
    setCartMessage({ added: shownQuantity })
    setQuantity(1)
    setNote('')
  }

  if (status !== 'ready') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-lto-cream px-6 text-center text-neutral-600">
        <p>
          {status === 'loading' && 'Loading dish…'}
          {status === 'missing' && 'This dish was removed from the menu.'}
          {status === 'error' && 'We couldn’t load this dish. Check your connection.'}
        </p>
        {status !== 'loading' && (
          <button type="button" onClick={() => navigate(`/stall/${id}`)} className="rounded-xl bg-lto-primary px-5 py-2.5 text-sm font-semibold text-lto-on-primary">
            Back to the stall
          </button>
        )}
      </div>
    )
  }

  const orderable = canOrder(item)
  const matches = matchesFor(item)

  return (
    <div className="min-h-dvh bg-lto-cream">
      <div className="mx-auto w-full max-w-2xl pb-28">
        {/* Fixed-height photo edge to edge; the back button floats over it. */}
        <div className="relative">
          <FoodImage
            src={item.imageUrl}
            className={`h-72 w-full sm:h-96 ${orderable ? '' : 'grayscale'}`}
            iconClassName="h-14 w-14 sm:h-16 sm:w-16"
          />
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="absolute top-[max(1rem,env(safe-area-inset-top))] left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-lto-primary-ink shadow-md hover:bg-white"
          >
            <ChevronIcon direction="left" className="h-7 w-7" />
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(item.id)}
            aria-label={favorites.has(item.id) ? 'Remove from favorites' : 'Add to favorites'}
            aria-pressed={favorites.has(item.id)}
            className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-lto-primary-ink shadow-md hover:bg-white"
          >
            <StarIcon filled={favorites.has(item.id)} className={`h-7 w-7 ${favorites.has(item.id) ? 'text-yellow-400' : 'text-lto-primary-ink'}`} />
          </button>
        </div>

        <div className="-mt-6 rounded-t-3xl bg-lto-surface px-5 pt-3 pb-10">
          <span className="mx-auto mb-4 block h-1 w-12 rounded-full bg-neutral-200" />

          <h1 className="font-sans text-2xl leading-tight font-bold text-lto-black sm:text-3xl">{item.name}</h1>
          <p className="mt-1 text-base font-semibold text-lto-primary-ink">₱ {item.price.toFixed(2)}</p>
          <p className="text-xs text-neutral-500">
            {[item.category, `about ${item.prepMinutes} mins prep`].filter(Boolean).join(' • ')}
          </p>
          {item.description && (
            <p className="mt-3 text-xs leading-relaxed text-neutral-600 sm:text-sm">{item.description}</p>
          )}

          {matches.length > 0 && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-lto-red-warning/10 px-3 py-2.5 text-sm font-semibold text-lto-red-warning">
              <WarningIcon className="mt-0.5 h-4 w-4 shrink-0" />
              Contains {matches.join(', ')}, which you listed as an allergen.
            </p>
          )}
          {stall && <StallLink stall={stall} />}

          <SectionHeader title="Ingredients" />
          <p className={`text-sm ${item.ingredients ? 'text-neutral-700' : 'italic text-neutral-400'}`}>
            {item.ingredients || 'Ingredients not provided'}
          </p>

          <SectionHeader title="Allergens" />
          <Allergens item={item} matches={matches} />

          {orderable && (
            <>
              <SectionHeader title="Utensils" hint="Required" />
              {UTENSIL_OPTIONS.map((option) => (
                <RadioOption
                  key={option}
                  label={option}
                  selected={utensils === option}
                  onSelect={() => {
                    setUtensils(option)
                    setCartMessage(null)
                  }}
                />
              ))}

              <SectionHeader title="Note to vendor" hint="Optional" />
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add your request..."
                rows={3}
                maxLength={200}
                className="w-full rounded-xl border border-lto-primary-line/60 px-3 py-2.5 text-sm text-lto-black placeholder:text-neutral-400 focus:ring-2 focus:ring-lto-primary-line/30 focus:outline-none"
              />
            </>
          )}
        </div>
      </div>

      <AddToCartBar
        item={item}
        orderable={orderable}
        quantity={shownQuantity}
        onDecrease={() => setQuantity(Math.max(1, shownQuantity - 1))}
        onIncrease={() => setQuantity(Math.min(maxQuantity, shownQuantity + 1))}
        onAdd={addToCart}
        message={cartMessage}
      />
    </div>
  )
}

// The stall selling this dish, in its theme color. Opens the stall page.
function StallLink({ stall }) {
  const color = stall.color || DEFAULT_STALL_COLOR
  return (
    <Link
      to={`/stall/${stall.id}`}
      className="mt-4 flex items-center gap-3 rounded-2xl border-[1.5px] p-2.5 pr-3 transition hover:shadow-md"
      style={{ borderColor: color, backgroundColor: `color-mix(in srgb, ${color} 15%, var(--color-lto-surface))` }}
    >
      <StallLogo stall={stall} className="h-12 w-12 border-2" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-lto-black sm:text-base">{stall.name}</span>
        <span className="block text-xs text-neutral-600">
          <span className={`font-semibold ${stall.isOpen ? 'text-green-700' : 'text-lto-primary-ink'}`}>{stall.isOpen ? 'Open now' : 'Closed'}</span>
          {' • View stall'}
        </span>
      </span>
      <ChevronIcon direction="right" className="h-5 w-5 shrink-0 text-neutral-500" />
    </Link>
  )
}

// Tags when the vendor listed allergens, "No allergens" only when they chose
// None, and a warning when they haven't said either way.
function Allergens({ item, matches }) {
  if (item.allergens.length > 0) {
    const sorted = [...item.allergens].sort((a, b) => Number(matches.includes(b)) - Number(matches.includes(a)))
    return (
      <ul className="flex flex-wrap gap-2" aria-label="Allergens">
        {sorted.map((name) => {
          const hit = matches.includes(name)
          return (
            <li
              key={name}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                hit
                  ? 'bg-lto-red-warning text-white ring-2 ring-lto-red-warning/30'
                  : 'bg-lto-primary text-lto-on-primary'
              }`}
            >
              {hit && <WarningIcon className="h-3.5 w-3.5" />}
              {name}
            </li>
          )
        })}
      </ul>
    )
  }
  if (item.allergenFree) return <p className="text-sm text-green-700">No allergens</p>
  return <p className="text-sm italic text-neutral-400">Allergen info not provided. Ask the vendor if you have allergies.</p>
}

// Bold section title with the optional/required hint on the right.
function SectionHeader({ title, hint }) {
  return (
    <div className="mt-5 mb-2 flex items-baseline justify-between border-t border-neutral-200 pt-4">
      <h2 className="font-sans text-lg font-bold text-lto-black lg:text-xl">{title}</h2>
      {hint && <span className="text-xs italic text-neutral-400">{hint}</span>}
    </div>
  )
}

// Sticky bar with the stepper, stock and the cart button. Disabled when the
// dish is sold out or unavailable.
function AddToCartBar({ item, orderable, quantity, onDecrease, onIncrease, onAdd, message }) {
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-neutral-200 bg-lto-primary-soft/95 backdrop-blur">
      {message && (
        <div
          role={message.error ? 'alert' : 'status'}
          className={`mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 pt-2.5 text-sm ${
            message.error ? 'text-red-700' : 'text-green-800'
          }`}
        >
          <span>{message.error ?? `Added ${message.added} to your cart.`}</span>
          {message.added && (
            <Link to="/cart" className="font-semibold text-lto-primary-ink underline">
              View cart
            </Link>
          )}
        </div>
      )}
      <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div>
          {orderable && <QuantityStepper quantity={quantity} max={item.stock} onDecrease={onDecrease} onIncrease={onIncrease} />}
          <StockLabel item={item} className="mt-0.5 block text-center text-[0.65rem]" />
        </div>
        <button
          type="button"
          onClick={onAdd}
          disabled={!orderable}
          className="flex-1 rounded-xl bg-lto-primary px-6 py-3 text-sm font-semibold text-lto-on-primary shadow-sm hover:bg-lto-primary/90 disabled:cursor-not-allowed disabled:bg-neutral-400 lg:text-base"
        >
          {orderable ? 'Add to Cart' : stockStatus(item) === 'sold-out' ? 'Sold out' : 'Unavailable'}
        </button>
      </div>
    </div>
  )
}
