import { Link, useNavigate } from 'react-router'
import CustomerPage, { PageMessage, SectionTitle } from '../components/customer/CustomerPage.jsx'
import FoodImage from '../components/customer/FoodImage.jsx'
import QuantityStepper from '../components/customer/QuantityStepper.jsx'
import { useCart } from '../components/customer/cartContext.js'
import { peso } from '../services/orderService.js'

// The cart, grouped by stall. Each stall is checked out as its own order,
// since each stall prepares and hands over its own food.
export default function Cart() {
  const navigate = useNavigate()
  const { lines, setQuantity, remove } = useCart()

  const stalls = []
  for (const line of lines) {
    let group = stalls.find((s) => s.stallId === line.stallId)
    if (!group) stalls.push((group = { stallId: line.stallId, stallName: line.stallName, lines: [] }))
    group.lines.push(line)
  }

  return (
    <CustomerPage active="cart">
      <div className="mt-6 flex items-baseline justify-between lg:mt-10">
        <h1 className="text-3xl text-lto-orange lg:text-4xl">Your cart</h1>
        <Link to="/orders" className="text-sm font-semibold text-lto-orange hover:underline">
          My orders
        </Link>
      </div>

      {stalls.length === 0 && (
        <PageMessage>
          Your cart is empty.{' '}
          <Link to="/home" className="font-semibold text-lto-orange underline">
            Find something to eat
          </Link>
        </PageMessage>
      )}

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        {stalls.map((group) => {
          const total = group.lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
          return (
            <section key={group.stallId} className="rounded-2xl border-[1.5px] border-lto-navy/30 bg-white p-4 shadow-sm">
              <SectionTitle
                action={
                  <Link to={`/stall/${group.stallId}`} className="text-xs font-semibold text-lto-orange hover:underline">
                    Add more
                  </Link>
                }
              >
                {group.stallName || 'Stall'}
              </SectionTitle>

              <ul className="divide-y divide-neutral-100">
                {group.lines.map((line) => (
                  <li key={line.key} className="flex gap-3 py-3">
                    <FoodImage src={line.imageUrl} className="h-16 w-16 shrink-0 rounded-xl" iconClassName="h-6 w-6" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-lto-black">{line.name}</p>
                      <p className="text-xs text-neutral-500">
                        {line.cutlery ? 'With utensils' : 'No utensils'}
                        {line.note && ` • “${line.note}”`}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <QuantityStepper
                          quantity={line.quantity}
                          max={99}
                          onDecrease={() => setQuantity(line.key, line.quantity - 1)}
                          onIncrease={() => setQuantity(line.key, line.quantity + 1)}
                        />
                        <span className="text-sm font-semibold text-lto-orange">{peso(line.price * line.quantity)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(line.key)}
                      aria-label={`Remove ${line.name}`}
                      className="h-8 self-start rounded-full px-2 text-xs font-semibold text-neutral-500 hover:bg-lto-peach hover:text-red-700"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex items-center justify-between border-t border-neutral-200 pt-3">
                <span className="text-sm font-bold text-lto-black uppercase">Total</span>
                <span className="text-lg font-bold text-lto-black">{peso(total)}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/checkout/${group.stallId}`)}
                className="mt-3 w-full rounded-xl bg-lto-orange py-3 text-sm font-semibold text-white shadow-sm hover:bg-lto-orange/90 lg:text-base"
              >
                Checkout {stalls.length > 1 && `at ${group.stallName}`}
              </button>
            </section>
          )
        })}
      </div>
    </CustomerPage>
  )
}
