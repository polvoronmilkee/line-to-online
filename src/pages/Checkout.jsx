import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import CustomerPage, { PageMessage } from '../components/customer/CustomerPage.jsx'
import RadioOption from '../components/customer/RadioOption.jsx'
import { useCart } from '../components/customer/cartContext.js'
import { formatTime, getStallSchedule, orderErrorMessage, peso, placeOrder } from '../services/orderService.js'

const STEP_MINUTES = 15

// Pickup times left today: every 15 minutes from when the food can be ready
// until closing, skipping scheduled closures. Empty if the stall is closed.
function pickupTimes({ stall, hours, closures }, prepMinutes, now = new Date()) {
  if (!stall?.is_open) return []
  const today = now.toLocaleDateString('en-US', { weekday: 'long' })
  const row = hours.find((h) => h.day_of_week === today)
  if (!row) return []

  const at = (time) => {
    const [h, m] = time.split(':').map(Number)
    const d = new Date(now)
    d.setHours(h, m, 0, 0)
    return d
  }
  const opens = at(row.open_time)
  const closes = at(row.close_time)
  const earliest = new Date(Math.max(opens, now.getTime() + prepMinutes * 60_000))
  const first = new Date(Math.ceil(earliest / (STEP_MINUTES * 60_000)) * STEP_MINUTES * 60_000)

  const times = []
  for (let t = first; t < closes; t = new Date(t.getTime() + STEP_MINUTES * 60_000)) {
    if (!closures.some((c) => t >= c.startsAt && t < c.endsAt)) times.push(t)
  }
  return times
}

// Checkout for one stall's items in the cart: dine-in or take-out, pickup
// time and payment method. Placing the order checks stock and hours again.
export default function Checkout() {
  const navigate = useNavigate()
  const { stallId } = useParams()
  const cart = useCart()
  const lines = cart.lines.filter((line) => line.stallId === stallId)
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const prepMinutes = Math.max(10, ...lines.map((line) => line.prepMinutes ?? 10))

  const [schedule, setSchedule] = useState(null)
  const [loadError, setLoadError] = useState(false)
  const [diningPref, setDiningPref] = useState(null)
  const [pickupAt, setPickupAt] = useState('')
  const [paymentMethod, setPaymentMethod] = useState(null)
  const [error, setError] = useState('')
  const [placing, setPlacing] = useState(false)

  useEffect(() => {
    getStallSchedule(stallId)
      .then(setSchedule)
      .catch(() => setLoadError(true))
  }, [stallId])

  if (lines.length === 0 && !placing) {
    return (
      <CustomerPage active="cart">
        <PageMessage>
          Nothing from this stall is in your cart.{' '}
          <Link to="/cart" className="font-semibold text-lto-orange underline">
            Back to cart
          </Link>
        </PageMessage>
      </CustomerPage>
    )
  }

  const times = schedule ? pickupTimes(schedule, prepMinutes) : []
  const hasQr = Boolean(schedule?.stall?.payment_qr_url)

  async function handlePlace() {
    setError('')
    if (!diningPref) return setError('Choose dine-in or take-out.')
    if (!pickupAt) return setError('Choose a pickup time.')
    if (!paymentMethod) return setError('Choose how you’ll pay.')
    setPlacing(true)
    try {
      const orderId = await placeOrder({ stallId, pickupAt: new Date(pickupAt), diningPref, paymentMethod, lines })
      cart.removeStall(stallId)
      navigate(`/orders/${orderId}`, { replace: true })
    } catch (err) {
      console.error(err)
      setError(orderErrorMessage(err))
      setPlacing(false)
    }
  }

  return (
    <CustomerPage active="cart">
      <div className="mx-auto max-w-2xl">
        <h1 className="mt-6 text-3xl text-lto-orange lg:mt-10 lg:text-4xl">Checkout</h1>
        <p className="text-sm text-neutral-600">{schedule?.stall?.name ?? lines[0]?.stallName}</p>

        <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-sans text-base font-bold tracking-normal text-lto-black">Your order</h2>
          <ul className="mt-2 space-y-2">
            {lines.map((line) => (
              <li key={line.key} className="flex justify-between gap-3 text-sm">
                <span>
                  <span className="font-bold">{line.quantity}×</span> {line.name}
                  <span className="block text-xs text-neutral-500">
                    {line.cutlery ? 'With utensils' : 'No utensils'}
                    {line.note && ` • “${line.note}”`}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">{peso(line.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-neutral-200 pt-3 font-bold">
            <span>TOTAL</span>
            <span>{peso(total)}</span>
          </div>
        </section>

        <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-sans text-base font-bold tracking-normal text-lto-black">Dine-in or take-out?</h2>
          <RadioOption label="Dine-in" selected={diningPref === 'dine_in'} onSelect={() => setDiningPref('dine_in')} />
          <RadioOption label="Take-out" selected={diningPref === 'take_out'} onSelect={() => setDiningPref('take_out')} />
        </section>

        <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-sans text-base font-bold tracking-normal text-lto-black">Pickup time</h2>
          {!schedule && !loadError && <p className="mt-2 text-sm text-neutral-500">Loading the stall’s hours…</p>}
          {loadError && <p className="mt-2 text-sm text-red-700">We couldn’t load the stall’s hours. Check your connection.</p>}
          {schedule && times.length === 0 && (
            <p className="mt-2 text-sm text-red-700">This stall isn’t taking orders for the rest of today.</p>
          )}
          {times.length > 0 && (
            <>
              <select
                value={pickupAt}
                onChange={(e) => setPickupAt(e.target.value)}
                className="mt-2 w-full rounded-xl border-[1.5px] border-lto-orange/50 bg-white px-3 py-3 text-base"
              >
                <option value="">Choose a time…</option>
                {times.map((t, index) => (
                  <option key={t.toISOString()} value={t.toISOString()}>
                    {formatTime(t)}
                    {index === 0 ? ' (earliest)' : ''}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-neutral-500">Your food takes about {prepMinutes} minutes to prepare.</p>
            </>
          )}
        </section>

        <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-sans text-base font-bold tracking-normal text-lto-black">Payment</h2>
          <RadioOption label="Cash upon pick-up" selected={paymentMethod === 'cash'} onSelect={() => setPaymentMethod('cash')} />
          {hasQr ? (
            <RadioOption label="Online via QR code" selected={paymentMethod === 'qr'} onSelect={() => setPaymentMethod('qr')} />
          ) : (
            schedule && <p className="py-2 text-xs text-neutral-500">This stall only takes cash for now.</p>
          )}
          {paymentMethod === 'qr' && (
            <p className="mt-1 text-xs text-neutral-600">
              After placing your order, scan the stall’s QR code to pay, then upload a screenshot as proof.
            </p>
          )}
        </section>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handlePlace}
          disabled={placing || times.length === 0}
          className="mt-5 w-full rounded-xl bg-lto-orange py-3.5 text-base font-semibold text-white shadow-sm hover:bg-lto-orange/90 disabled:bg-neutral-400"
        >
          {placing ? 'Placing your order…' : `Place order • ${peso(total)}`}
        </button>
      </div>
    </CustomerPage>
  )
}
