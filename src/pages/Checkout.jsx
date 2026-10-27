import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import PlainPage from '../components/customer/PlainPage.jsx'
import { useCart } from '../components/customer/cartContext.js'
import { CANCEL_MINUTES, NO_RESPONSE_MINUTES, formatTime, getStallSchedule, orderErrorMessage, peso, placeOrder } from '../services/orderService.js'

const STEP_MINUTES = 15

// Pickup times left today: every 15 minutes from when the food can be ready
// until closing, skipping scheduled closures. When none are left, `reason`
// says why.
function pickupTimes({ stall, hours, closures }, prepMinutes, now = new Date()) {
  if (!stall?.is_open) return { times: [], reason: 'The stall is closed right now' }
  const today = now.toLocaleDateString('en-US', { weekday: 'long' })
  const row = hours.find((h) => h.day_of_week === today)
  if (!row) return { times: [], reason: 'The stall is closed today' }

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
  const isClosedAt = (t) => closures.some((c) => t >= c.startsAt && t < c.endsAt)

  const times = []
  for (let t = first; t < closes; t = new Date(t.getTime() + STEP_MINUTES * 60_000)) {
    if (!isClosedAt(t)) times.push(t)
  }
  // Close to closing time, the next 15-minute step can fall after it; the
  // last minute before closing still works if the food is ready by then.
  const lastCall = new Date(closes.getTime() - 60_000)
  if (times.length === 0 && earliest <= lastCall && !isClosedAt(lastCall)) times.push(lastCall)

  if (times.length > 0) return { times, reason: '' }
  if (closures.some((c) => now >= c.startsAt && now < c.endsAt)) return { times, reason: 'The stall is closed for now' }
  if (now < closes) return { times, reason: `Too late to order today; it closes at ${formatTime(closes)}` }
  return { times, reason: 'The stall is closed for today' }
}

// "Choose Payment Method", as in the client's screen: the items, the total,
// then cash or QR. Pickup time and dine-in or take-out are asked right above
// the payment buttons; tapping a payment button places the order.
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
  const [error, setError] = useState('')
  const [placing, setPlacing] = useState(null) // the payment method being placed
  const [confirming, setConfirming] = useState(null) // the payment method awaiting the cancel notice

  useEffect(() => {
    getStallSchedule(stallId)
      .then(setSchedule)
      .catch(() => setLoadError(true))
  }, [stallId])

  if (lines.length === 0 && !placing) {
    return (
      <PlainPage title="Choose Payment Method" backTo="/cart">
        <p className="mt-16 px-5 text-center text-neutral-600">
          Nothing from this stall is in your cart.{' '}
          <Link to="/cart" className="font-semibold text-lto-primary-ink underline">
            Back to cart
          </Link>
        </p>
      </PlainPage>
    )
  }

  const { times, reason } = schedule ? pickupTimes(schedule, prepMinutes) : { times: [], reason: '' }
  // The earliest time unless the customer picks another.
  const chosenTime = pickupAt || times[0]?.toISOString() || ''
  const hasQr = Boolean(schedule?.stall?.payment_qr_url)
  const closed = schedule && times.length === 0

  // Shows the cancel-time notice first; the order is placed from there.
  function pay(paymentMethod) {
    setError('')
    if (!diningPref) return setError('Choose dine-in or take-out first.')
    if (!chosenTime) return setError('This stall isn’t taking orders right now.')
    setConfirming(paymentMethod)
  }

  async function confirmOrder() {
    const paymentMethod = confirming
    setConfirming(null)
    setPlacing(paymentMethod)
    try {
      const orderId = await placeOrder({ stallId, pickupAt: new Date(chosenTime), diningPref, paymentMethod, lines })
      cart.removeStall(stallId)
      navigate(`/orders/${orderId}`, { replace: true })
    } catch (err) {
      console.error(err)
      setError(orderErrorMessage(err))
      setPlacing(null)
    }
  }

  return (
    <PlainPage title="Choose Payment Method" backTo="/cart">
      <div className="mx-auto w-full max-w-2xl px-5 pb-[26rem]">
        <h2 className="mt-8 font-sans text-lg font-bold tracking-normal text-lto-black">Your Cart</h2>
        <p className="text-xs text-neutral-500">{schedule?.stall?.name ?? lines[0]?.stallName}</p>
        <ul className="mt-4 space-y-4">
          {lines.map((line) => (
            <li key={line.key} className="flex gap-4">
              <span className="w-6 shrink-0 text-2xl leading-none font-bold text-lto-black">{line.quantity}</span>
              <div className="min-w-0 flex-1">
                <p className="leading-tight font-semibold text-neutral-700">{line.name}</p>
                <ul className="mt-1 list-disc pl-5 text-sm text-neutral-600">
                  {diningPref && <li>{diningPref === 'dine_in' ? 'Dine in' : 'Take out'}</li>}
                  <li>{line.cutlery ? 'With utensils' : 'No utensils'}</li>
                  {line.note && <li>“{line.note}”</li>}
                </ul>
              </div>
              <span className="shrink-0 text-neutral-500">{peso(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex justify-between font-bold text-lto-black">
          <span>TOTAL</span>
          <span className="font-semibold text-neutral-600">{peso(total)}</span>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 rounded-t-[2rem] bg-lto-surface shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.2)]">
        <div className="mx-auto w-full max-w-2xl px-8 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 gap-3">
            {[
              ['dine_in', 'Dine in'],
              ['take_out', 'Take out'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setDiningPref(value)
                  setError('')
                }}
                aria-pressed={diningPref === value}
                className={`rounded-xl border-[1.5px] py-2.5 text-sm font-bold ${
                  diningPref === value ? 'border-lto-primary-line bg-lto-primary text-lto-on-primary' : 'border-lto-primary-line/60 text-lto-primary-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="mt-3 flex items-center justify-between gap-3 text-sm font-semibold text-lto-black">
            Pickup time
            {times.length > 0 ? (
              <select
                value={chosenTime}
                onChange={(e) => setPickupAt(e.target.value)}
                className="rounded-xl border-[1.5px] border-lto-primary-line/60 bg-lto-surface px-3 py-2 text-sm font-semibold text-lto-primary-ink"
              >
                {times.map((t, index) => (
                  <option key={t.toISOString()} value={t.toISOString()}>
                    {formatTime(t)}
                    {index === 0 ? ' (earliest)' : ''}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-right font-normal text-red-700">
                {loadError ? 'Couldn’t load the stall’s hours' : closed ? reason : 'Loading…'}
              </span>
            )}
          </label>

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-5 space-y-4">
            <PayButton onClick={() => pay('cash')} disabled={Boolean(placing) || closed}>
              {placing === 'cash' ? 'Placing order…' : 'Cash upon pick-up'}
            </PayButton>
            {hasQr && (
              <PayButton onClick={() => pay('qr')} disabled={Boolean(placing) || closed}>
                {placing === 'qr' ? 'Placing order…' : 'Online via QR code'}
              </PayButton>
            )}
            {schedule && !hasQr && <p className="text-center text-xs text-neutral-500">This stall only takes cash for now.</p>}
          </div>
        </div>
      </div>
      {confirming && <CancelNotice onConfirm={confirmOrder} onBack={() => setConfirming(null)} />}
    </PlainPage>
  )
}

// Shown before the order is placed, so customers know how long they can
// still cancel.
function CancelNotice({ onConfirm, onBack }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div role="alertdialog" aria-modal="true" aria-labelledby="cancel-notice-title" aria-describedby="cancel-notice-body" className="w-full max-w-md rounded-2xl bg-lto-surface p-6 shadow-xl">
        <h2 id="cancel-notice-title" className="text-2xl text-lto-primary-ink uppercase">Before you order</h2>
        <p id="cancel-notice-body" className="mt-3 text-sm text-lto-black">
          You can cancel this order within <strong>{CANCEL_MINUTES} minutes</strong> after placing it, as long as the stall hasn’t
          accepted it yet. After that, you can only cancel if the stall still hasn’t accepted it after {NO_RESPONSE_MINUTES} minutes.
        </p>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onBack} className="h-12 flex-1 rounded-xl border-[1.5px] border-neutral-300 text-sm font-semibold text-lto-black">
            Go back
          </button>
          <button type="button" onClick={onConfirm} autoFocus className="h-12 flex-[1.4] rounded-xl bg-lto-primary text-sm font-bold text-lto-on-primary">
            Place order
          </button>
        </div>
      </div>
    </div>
  )
}

function PayButton({ onClick, disabled, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-2xl border-[1.5px] border-lto-primary-line py-4 text-base font-bold tracking-wide text-lto-primary-ink uppercase hover:bg-lto-primary-soft disabled:border-neutral-300 disabled:text-neutral-400"
    >
      {children}
    </button>
  )
}
