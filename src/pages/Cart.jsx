import { Link, useNavigate } from 'react-router'
import FoodImage from '../components/customer/FoodImage.jsx'
import PlainPage from '../components/customer/PlainPage.jsx'
import { useCart } from '../components/customer/cartContext.js'
import { TrashIcon } from '../components/vendor/Icons.jsx'
import { peso } from '../services/orderService.js'
import CustomerPage from '../components/customer/CustomerPage.jsx'

// "Your Cart", as in the client's cart screen. Items from more than one
// stall are paid for one stall at a time, since each stall prepares and
// hands over its own food.
export default function Cart() {
  const navigate = useNavigate()
  const { lines, setQuantity, remove, clear } = useCart()

  const stallIds = [...new Set(lines.map((line) => line.stallId))]
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

  return (
    <CustomerPage active="cart">
    <PlainPage
      title="Your Cart"
      backTo="/home"
      action={
        lines.length > 0 && (
          <button type="button" onClick={clear} className="text-lg text-lto-ink underline underline-offset-4">
            Clear All
          </button>
        )
      }
    >
      <div className="mx-auto w-full max-w-2xl px-5 pb-56">
        <Link to="/orders" className="mt-2 inline-block text-sm font-semibold text-lto-ink underline underline-offset-4">
          My orders
        </Link>

        {lines.length === 0 && (
          <p className="mt-16 text-center text-neutral-600">
            Your cart is empty.{' '}
            <Link to="/home" className="font-semibold text-lto-primary-ink underline">
              Find something to eat
            </Link>
          </p>
        )}

        {stallIds.map((stallId) => {
          const stallLines = lines.filter((line) => line.stallId === stallId)
          return (
            <section key={stallId} className="mt-6">
              {stallIds.length > 1 && <h2 className="mb-2 font-sans text-sm font-bold tracking-normal text-neutral-600">{stallLines[0].stallName}</h2>}
              <ul className="space-y-5">
                {stallLines.map((line) => (
                  <li key={line.key} className="relative rounded-3xl border-[1.5px] border-lto-primary-line bg-lto-cream p-4 pr-5 shadow-[0_8px_16px_-8px_rgba(0,0,0,0.15)]">
                    <button
                      type="button"
                      onClick={() => remove(line.key)}
                      aria-label={`Remove ${line.name}`}
                      className="absolute -top-3 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-lto-cream text-lto-primary-ink hover:text-red-700"
                    >
                      <TrashIcon className="h-6 w-6" />
                    </button>
                    <div className="flex items-center gap-4">
                      <FoodImage src={line.imageUrl} className="h-20 w-28 shrink-0 rounded-2xl" iconClassName="h-7 w-7" />
                      <div className="min-w-0 flex-1">
                        <p className="text-base leading-tight font-bold text-lto-black">{line.name}</p>
                        <p className="text-base font-semibold text-neutral-500">{peso(line.price)}</p>
                        <p className="text-xs text-neutral-500">
                          {line.cutlery ? 'With utensils' : 'No utensils'}
                          {line.note && ` • “${line.note}”`}
                        </p>
                        <div className="mt-1 flex items-center justify-end gap-3">
                          <StepButton label={`One less ${line.name}`} disabled={line.quantity <= 1} onClick={() => setQuantity(line.key, line.quantity - 1)}>
                            −
                          </StepButton>
                          <span className="min-w-5 text-center text-lg font-semibold text-lto-primary-ink">{line.quantity}</span>
                          <StepButton label={`One more ${line.name}`} onClick={() => setQuantity(line.key, line.quantity + 1)} solid>
                            +
                          </StepButton>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      {lines.length > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(5rem_+_max(1rem,env(safe-area-inset-bottom)))] border-t border-neutral-200 bg-lto-cream lg:bottom-0">
          <div className="mx-auto w-full max-w-2xl px-5 pt-5 pb-5 lg:pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-4xl tracking-wider text-lto-primary-ink">TOTAL</span>
              <span className="text-2xl font-semibold text-neutral-600">{peso(total)}</span>
            </div>
            {stallIds.length > 1 && (
              <p className="mt-1 text-xs text-neutral-500">Your items are from {stallIds.length} stalls; you’ll pay for each stall separately.</p>
            )}
            <button
              type="button"
              onClick={() => navigate(`/checkout/${stallIds[0]}`)}
              className="mt-4 w-full rounded-2xl bg-lto-primary py-4 text-base font-bold text-lto-on-primary shadow-md hover:brightness-95"
            >
              Proceed to Payment
            </button>
          </div>
        </div>
      )}
    </PlainPage>
    </CustomerPage>
  )
}

function StepButton({ label, disabled, onClick, solid, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none font-bold disabled:opacity-40 ${
        solid ? 'bg-lto-primary text-lto-on-primary' : 'bg-lto-primary-soft text-lto-primary-ink'
      }`}
    >
      {children}
    </button>
  )
}
