import { useNavigate, useParams } from 'react-router'
import FoodImage from '../components/customer/FoodImage.jsx'
import { ChevronIcon, InfoIcon } from '../components/customer/Icons.jsx'
import { foodDetails, menuItems } from '../data/stallDetails.js'

// Nutrition facts for a dish, opened from the food details "i" button.
// Values are shared sample data until the backend provides them.
export default function NutritionFacts() {
  const navigate = useNavigate()
  const { foodId } = useParams()
  const item = menuItems.find((entry) => entry.id === foodId) ?? menuItems[0]

  return (
    <div className="min-h-dvh bg-lto-cream">
      <div className="mx-auto w-full max-w-2xl pb-10">
        <div className="bg-lto-primary-soft pt-[max(1rem,env(safe-area-inset-top))] pb-10">
          <div className="px-4 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Back"
              className="flex h-10 w-10 items-center justify-center rounded-full text-lto-primary-ink hover:bg-white/60"
            >
              <ChevronIcon direction="left" className="h-7 w-7" />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-3 px-5">
            <InfoIcon className="h-10 w-10 shrink-0 text-lto-primary-ink" />
            <h1 className="font-display text-2xl leading-tight uppercase tracking-wider text-lto-primary-ink sm:text-3xl">
              {item.name}
            </h1>
          </div>

          {/* Placeholder for the dish photo, sized like a plate. */}
          <FoodImage
            className="mx-auto mt-6 h-44 w-44 rounded-full sm:h-52 sm:w-52"
            iconClassName="h-14 w-14 sm:h-16 sm:w-16"
          />
        </div>

        <div className="-mt-6 rounded-t-3xl bg-lto-surface px-5 pt-6 pb-10">
          <h2 className="font-sans text-xl font-bold text-lto-black">
            Nutrition Facts{' '}
            <span className="text-sm font-normal italic text-neutral-400">(per serving)</span>
          </h2>
          <dl className="mt-4">
            {foodDetails.nutrition.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between border-t border-neutral-200 py-3.5"
              >
                <dt className="text-sm text-neutral-700 lg:text-base">{row.label}</dt>
                <dd className="text-sm text-neutral-500 lg:text-base">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
