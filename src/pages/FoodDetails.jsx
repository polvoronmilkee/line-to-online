import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import FoodImage from '../components/customer/FoodImage.jsx'
import { ChevronIcon, InfoIcon } from '../components/customer/Icons.jsx'
import QuantityStepper from '../components/customer/QuantityStepper.jsx'
import RadioOption from '../components/customer/RadioOption.jsx'
import { foodDetails, menuItems } from '../data/stallDetails.js'

// Food details page: dish photo, options and the add-to-cart bar.
// Static sample data; selections and the cart are local-only for now.
export default function FoodDetails() {
  const navigate = useNavigate()
  const { id, foodId } = useParams()
  const item = menuItems.find((entry) => entry.id === foodId) ?? menuItems[0]
  const { description, stock, extras, diningOptions, utensilOptions } = foodDetails

  const [quantity, setQuantity] = useState(1)
  const [selectedExtras, setSelectedExtras] = useState(() => new Set())
  const [diningPreference, setDiningPreference] = useState(null)
  const [utensils, setUtensils] = useState(null)
  const [note, setNote] = useState('')

  function toggleExtra(extraId) {
    setSelectedExtras((current) => {
      const next = new Set(current)
      if (next.has(extraId)) next.delete(extraId)
      else next.add(extraId)
      return next
    })
  }

  const addToCart = () => {} // TODO: send the configured order to the cart

  return (
    <div className="min-h-dvh bg-lto-cream">
      <div className="mx-auto w-full max-w-2xl pb-28">
        <div className="bg-lto-peach pt-[max(1rem,env(safe-area-inset-top))] pb-10">
          <div className="flex items-center justify-between px-4 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Back"
              className="flex h-10 w-10 items-center justify-center rounded-full text-lto-orange hover:bg-white/60"
            >
              <ChevronIcon direction="left" className="h-7 w-7" />
            </button>
            <button
              type="button"
              onClick={() => navigate(`/stall/${id}/food/${item.id}/nutrition`)}
              aria-label="Nutrition facts"
              className="flex h-10 w-10 items-center justify-center rounded-full text-lto-orange hover:bg-white/60"
            >
              <InfoIcon className="h-8 w-8" />
            </button>
          </div>

          {/* Placeholder for the dish photo, sized like a plate. */}
          <FoodImage
            className="mx-auto mt-4 h-44 w-44 rounded-full sm:h-52 sm:w-52"
            iconClassName="h-14 w-14 sm:h-16 sm:w-16"
          />
        </div>

        <div className="-mt-6 rounded-t-3xl bg-white px-5 pt-3 pb-10">
          <span className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-neutral-200" />

          <h1 className="font-sans text-2xl leading-tight font-bold text-lto-black sm:text-3xl">
            {item.name}
          </h1>
          <p className="mt-1 text-base font-semibold text-lto-orange">
            from ₱ {item.price.toFixed(2)}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-neutral-600 sm:text-sm">
            {description}
          </p>

          <SectionHeader title="Extra" hint="Optional" />
          {extras.map((extra) => (
            <RadioOption
              key={extra.id}
              label={extra.label}
              surcharge={extra.price}
              selected={selectedExtras.has(extra.id)}
              onSelect={() => toggleExtra(extra.id)}
            />
          ))}

          <SectionHeader title="Dining Preference" hint="Required" />
          {diningOptions.map((option) => (
            <RadioOption
              key={option}
              label={option}
              selected={diningPreference === option}
              onSelect={() => setDiningPreference(option)}
            />
          ))}

          <SectionHeader title="Utensils" hint="Required" />
          {utensilOptions.map((option) => (
            <RadioOption
              key={option}
              label={option}
              selected={utensils === option}
              onSelect={() => setUtensils(option)}
            />
          ))}

          <SectionHeader title="Note to vendor" hint="Optional" />
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add your request..."
            rows={3}
            className="w-full rounded-xl border border-lto-orange/60 px-3 py-2.5 text-sm text-lto-black placeholder:text-neutral-400 focus:ring-2 focus:ring-lto-orange/30 focus:outline-none"
          />
        </div>
      </div>

      <AddToCartBar
        quantity={quantity}
        stock={stock}
        onDecrease={() => setQuantity((value) => Math.max(1, value - 1))}
        onIncrease={() => setQuantity((value) => Math.min(stock, value + 1))}
        onAdd={addToCart}
      />
    </div>
  )
}

// Bold section title with the optional/required hint on the right.
function SectionHeader({ title, hint }) {
  return (
    <div className="mt-5 flex items-baseline justify-between border-t border-neutral-200 pt-4">
      <h2 className="font-sans text-lg font-bold text-lto-black lg:text-xl">{title}</h2>
      <span className="text-xs italic text-neutral-400">{hint}</span>
    </div>
  )
}

// Sticky bar with the stepper, stock count and the cart button.
function AddToCartBar({ quantity, stock, onDecrease, onIncrease, onAdd }) {
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-neutral-200 bg-lto-peach/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div>
          <QuantityStepper
            quantity={quantity}
            max={stock}
            onDecrease={onDecrease}
            onIncrease={onIncrease}
          />
          <p className="mt-0.5 text-center text-[0.65rem] font-medium text-lto-orange">
            {stock} in stock
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="flex-1 rounded-xl bg-lto-orange px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-lto-orange/90 lg:text-base"
        >
          Add to Cart
        </button>
      </div>
    </div>
  )
}
