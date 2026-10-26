import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { StarIcon } from '../components/customer/Icons.jsx'
import PlainPage from '../components/customer/PlainPage.jsx'
import { useSession } from '../hooks/useSession.js'
import {
  CANCEL_MINUTES,
  NO_RESPONSE_MINUTES,
  cancelDeadline,
  cancelOrder,
  checkProofPhoto,
  formatOrderNo,
  formatPickup,
  getOrder,
  noResponseAt,
  orderErrorMessage,
  peso,
  submitPaymentProof,
  submitReview,
  watchOrder,
} from '../services/orderService.js'

const STEPS = [
  { status: 'preparing', label: 'Preparing', Icon: CookingIcon },
  { status: 'ready', label: 'Ready for pickup', Icon: BagsIcon },
  { status: 'completed', label: 'Completed', Icon: CheckIcon },
]

// The waiting page, as in the client's screen: three steps, the estimated
// preparation time, the items and the order number. Updates live as the
// stall accepts, prepares and hands over the order.
export default function OrderTracking() {
  const { orderId } = useParams()
  const { user } = useSession()
  const [order, setOrder] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | missing | error
  const now = useNow()

  const load = useCallback(async () => {
    try {
      const found = await getOrder(orderId)
      if (!found) return setStatus('missing')
      setOrder(found)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [orderId])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => watchOrder(orderId, () => load()), [orderId, load])

  if (status !== 'ready') {
    return (
      <PlainPage backTo="/orders">
        <p className="mt-16 px-5 text-center text-neutral-600">
          {status === 'loading' && 'Loading your order…'}
          {status === 'missing' && 'We couldn’t find this order.'}
          {status === 'error' && (
            <>
              We couldn’t load your order.{' '}
              <button type="button" onClick={load} className="font-semibold text-lto-primary-ink underline">
                Try again
              </button>
            </>
          )}
        </p>
      </PlainPage>
    )
  }

  const stopped = order.status === 'rejected' || order.status === 'cancelled'

  return (
    <PlainPage backTo="/orders">
      <div className="mx-auto w-full max-w-2xl">
        {stopped ? (
          <div className="px-5 pt-4 pb-10 text-center">
            <p className="font-display text-4xl tracking-wider text-lto-primary-ink uppercase">
              {order.status === 'rejected' ? 'Order not accepted' : 'Order cancelled'}
            </p>
            <p className="mt-2 text-sm text-neutral-600">
              {order.status === 'rejected' ? `${order.stall?.name} couldn’t take this order. Nothing was charged.` : 'You cancelled this order.'}
            </p>
          </div>
        ) : (
          <>
            <Steps current={order.status} />
            {order.status === 'pending' && (
              <p className="px-5 pt-4 text-center text-sm font-semibold text-lto-ink">Waiting for {order.stall?.name} to accept your order…</p>
            )}
            {order.status === 'ready' && (
              <p className="px-5 pt-4 text-center text-sm font-semibold text-green-700">Your food is ready! Show your order number at the stall.</p>
            )}
          </>
        )}

        <div className="mt-8 rounded-t-[2.5rem] border-t-[1.5px] border-lto-primary-line bg-lto-cream pb-12 shadow-[0_-10px_20px_-12px_rgba(0,0,0,0.25)]">
          {!stopped && (
            <section className="border-b border-neutral-200 px-8 py-8 text-center text-lto-ink">
              <p className="text-lg tracking-wide">{order.status === 'completed' ? 'Picked up' : 'Estimated Preparation Time'}</p>
              <p className="mt-1 text-2xl font-bold">{prepTimeText(order, now)}</p>
              {order.status !== 'completed' && <p className="mt-1 text-xs text-neutral-500">Pickup: {formatPickup(order.pickupAt)}</p>}
            </section>
          )}

          <section className="px-8 pt-6 text-lto-ink">
            <h2 className="font-sans text-lg font-bold tracking-normal text-lto-black">Items</h2>
            <ul className="mt-4 space-y-4">
              {order.items.map((item) => (
                <li key={item.id} className="grid grid-cols-[1fr_auto_auto] items-start gap-4">
                  <span className="min-w-0 leading-tight font-semibold text-lto-black">
                    {item.name}
                    <span className="mt-0.5 block text-xs font-normal text-neutral-500">
                      {item.cutlery ? 'With utensils' : 'No utensils'}
                      {item.note && ` • “${item.note}”`}
                    </span>
                  </span>
                  <span className="font-semibold">{item.quantity}x</span>
                  <span className="w-20 text-right text-lg font-semibold text-lto-primary-ink">{peso(item.price * item.quantity).replace('.00', '')}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex justify-between border-t-2 border-neutral-300 pt-5 text-xl font-semibold">
              <span>Total</span>
              <span className="text-lto-primary-ink">{peso(order.total).replace('.00', '')}</span>
            </div>
            <p className="mt-1 text-xs text-neutral-500">{order.diningPref === 'dine_in' ? 'Dine in' : 'Take out'}</p>
          </section>

          <section className="mt-6 flex items-center justify-between border-t border-neutral-200 px-8 pt-6 text-lto-ink">
            <span className="text-xl tracking-wide">Order No.</span>
            <span className="text-xl font-bold">{formatOrderNo(order.orderNo)}</span>
          </section>

          {order.payment && !stopped && <PaymentSection order={order} userId={user.id} onChange={load} />}
          {order.status === 'pending' && <CancelOrder orderId={order.id} deadline={cancelDeadline(order)} reopensAt={noResponseAt(order)} onDone={load} />}
          {order.review && (
            <p className="mt-6 px-8 text-center text-sm text-neutral-600">
              You rated this order {order.review.rating}/5{order.review.comment && `: “${order.review.comment}”`}
            </p>
          )}
          {/* Sits right under Cancel Order when that shows, so the two read as a pair. */}
          <div className={`px-8 ${order.status === 'pending' ? 'mt-3' : 'mt-8'}`}>
            <Link
              to="/orders"
              className="flex w-full items-center justify-center rounded-2xl border-[1.5px] border-lto-primary-line py-3.5 text-sm font-bold text-lto-primary-ink hover:bg-lto-primary-soft"
            >
              My Orders
            </Link>
          </div>
        </div>
      </div>

      {order.status === 'completed' && !order.review && <RatingPopups orderId={order.id} onDone={load} />}
    </PlainPage>
  )
}

// Re-renders every 30 seconds, so the minutes left count down.
function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])
  return now
}

function prepTimeText(order, now) {
  if (order.status === 'completed') return 'Enjoy your meal!'
  if (order.status === 'ready') return 'Ready now'
  const minutes = Math.ceil(((order.readyAt ?? order.pickupAt) - now) / 60000)
  if (minutes <= 1) return 'Any minute now'
  return `${minutes} minutes`
}

function Steps({ current }) {
  const reached = STEPS.findIndex((step) => step.status === current)
  return (
    <ol className="relative mt-6 flex justify-around px-2">
      <span className="absolute inset-x-0 top-[3.25rem] h-[3px] bg-lto-ink" aria-hidden="true" />
      {STEPS.map(({ status, label, Icon }, index) => {
        const active = index === reached
        const done = index < reached
        return (
          <li key={status} className="relative flex w-28 flex-col items-center gap-2 text-center" aria-current={active ? 'step' : undefined}>
            <span
              className={`flex h-[6.5rem] w-[6.5rem] items-center justify-center rounded-full border-[3px] ${
                active ? 'border-lto-primary-line bg-lto-primary-soft text-lto-primary-ink' : done ? 'border-lto-primary-line bg-lto-primary text-lto-on-primary' : 'border-lto-ink bg-lto-cream text-lto-ink'
              }`}
            >
              <Icon className="h-14 w-14" />
            </span>
            <span className={`font-display text-sm leading-tight tracking-wider uppercase ${active || done ? 'text-lto-primary-ink' : 'text-lto-ink'}`}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}

// Cash: pay at pickup. QR: scan the stall's QR, then send a screenshot.
function PaymentSection({ order, userId, onChange }) {
  const { payment } = order
  const [file, setFile] = useState(null)
  const [referenceNo, setReferenceNo] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const needsProof = payment.method === 'qr' && payment.status !== 'verified' && (!payment.proofPath || payment.status === 'rejected')
  const statusText =
    payment.status === 'verified'
      ? 'Paid ✓'
      : payment.status === 'rejected'
        ? 'The stall couldn’t confirm your payment. Check the amount and send a new screenshot.'
        : payment.method === 'cash'
          ? `Pay ${peso(payment.amount)} in cash at pickup.`
          : payment.proofPath
            ? 'Screenshot sent. The stall is checking it.'
            : `Scan the QR code to pay ${peso(payment.amount)}, then send a screenshot.`

  async function handleSend(event) {
    event.preventDefault()
    if (!file) return setError('Choose your payment screenshot.')
    setSending(true)
    setError('')
    try {
      await submitPaymentProof({ userId, orderId: order.id, file, referenceNo })
      setFile(null)
      setReferenceNo('')
      onChange()
    } catch (err) {
      console.error(err)
      setError(orderErrorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="mt-6 border-t border-neutral-200 px-8 pt-6 text-lto-ink">
      <div className="flex items-baseline justify-between">
        <span className="text-lg tracking-wide">{payment.method === 'qr' ? 'Online via QR code' : 'Cash upon pick-up'}</span>
        <span className="font-semibold text-lto-primary-ink">{peso(payment.amount)}</span>
      </div>
      <p className={`mt-1 text-sm ${payment.status === 'verified' ? 'font-semibold text-green-700' : payment.status === 'rejected' ? 'text-red-700' : 'text-neutral-600'}`}>
        {statusText}
      </p>

      {needsProof && (
        <form onSubmit={handleSend} className="mt-4 space-y-3">
          {order.stall?.paymentQrUrl && (
            <div className="text-center">
              <img src={order.stall.paymentQrUrl} alt={`${order.stall.name} payment QR code`} className="mx-auto max-h-72 rounded-xl border border-neutral-200 bg-white" />
              <DownloadQrButton url={order.stall.paymentQrUrl} stallName={order.stall.name} />
            </div>
          )}
          <label className="block text-sm font-medium">
            Payment screenshot
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const picked = e.target.files?.[0] ?? null
                const problem = picked && checkProofPhoto(picked)
                setError(problem || '')
                setFile(problem ? null : picked)
              }}
              className="mt-1 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-lto-primary-soft file:px-3 file:py-2 file:font-semibold file:text-lto-primary-ink"
            />
          </label>
          <label className="block text-sm font-medium">
            Reference number <span className="font-normal text-neutral-500">(optional)</span>
            <input
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              maxLength={40}
              className="mt-1 w-full rounded-xl border-[1.5px] border-lto-ink/40 bg-lto-surface px-3 py-2.5 text-base"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={sending} className="w-full rounded-2xl bg-lto-primary py-3.5 text-sm font-bold text-lto-on-primary disabled:bg-neutral-400">
            {sending ? 'Sending…' : 'Send payment screenshot'}
          </button>
        </form>
      )}
    </section>
  )
}

// Saves the stall's QR as an image, so the customer can open it in GCash
// or their bank app. Browsers ignore a plain download link for images from
// another site (the QR is in Supabase storage), so it's fetched first.
function DownloadQrButton({ url, stallName }) {
  const [saving, setSaving] = useState(false)

  async function handleDownload() {
    setSaving(true)
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const blob = await response.blob()
      const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg'
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${stallName || 'stall'} payment QR.${ext}`
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
    } catch {
      // Couldn't download it here; open it so it can be saved from the browser.
      window.open(url, '_blank', 'noopener')
    } finally {
      setSaving(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={saving}
      className="mt-3 inline-flex items-center gap-2 rounded-xl border-[1.5px] border-lto-primary-line px-4 py-2 text-sm font-bold text-lto-primary-ink hover:bg-lto-primary-soft disabled:opacity-60"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
      </svg>
      {saving ? 'Saving…' : 'Download QR code'}
    </button>
  )
}

const secondsUntil = (date, now) => Math.max(0, Math.ceil((date.getTime() - now) / 1000))
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// While the stall hasn't accepted the order: cancelling is open for
// CANCEL_MINUTES after placing it, with a countdown, then closed until
// NO_RESPONSE_MINUTES have passed, when it opens again in case the stall
// never saw the order.
function CancelOrder({ orderId, deadline, reopensAt, onDone }) {
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const secondsLeft = secondsUntil(deadline, now)
  const secondsToReopen = secondsUntil(reopensAt, now)

  useEffect(() => {
    if (secondsToReopen === 0) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [secondsToReopen])

  if (secondsLeft === 0 && secondsToReopen > 0 && !error) {
    return (
      <p className="mt-6 px-8 text-center text-sm text-neutral-500">
        The {CANCEL_MINUTES} minutes to cancel have passed. If the stall still hasn’t accepted your order in{' '}
        {clock(secondsToReopen)}, you can cancel it then.
      </p>
    )
  }
  const stallSilent = secondsToReopen === 0

  async function handleCancel() {
    setError('')
    try {
      await cancelOrder(orderId)
      onDone()
    } catch (err) {
      setError(orderErrorMessage(err))
      setConfirming(false)
    }
  }

  return (
    <div className="mt-6 px-8 text-center">
      {stallSilent && !confirming && (
        <p className="mb-2 text-sm text-neutral-600">
          The stall hasn’t accepted your order after {NO_RESPONSE_MINUTES} minutes. You can cancel it now.
        </p>
      )}
      {confirming ? (
        <div className="rounded-2xl border border-red-200 bg-lto-surface p-4">
          <p className="font-semibold text-lto-black">Cancel this order?</p>
          <div className="mt-3 flex gap-3">
            <button type="button" onClick={() => setConfirming(false)} className="h-11 flex-1 rounded-xl border border-neutral-300 text-sm">
              Keep it
            </button>
            <button type="button" onClick={handleCancel} className="h-11 flex-1 rounded-xl bg-[#dc2626] text-sm font-semibold text-white">
              Cancel order
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="w-full rounded-2xl border-[1.5px] border-red-600 py-3.5 text-sm font-bold text-red-700 hover:bg-red-50"
        >
          {stallSilent ? 'Cancel Order' : `Cancel Order (${clock(secondsLeft)} left)`}
        </button>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  )
}

// "Order Completed!" then "Ratings", as in the client's two pop-ups.
function RatingPopups({ orderId, onDone }) {
  const dismissKey = `lto-rating-dismissed-${orderId}`
  const [step, setStep] = useState(() => (sessionStorageGet(dismissKey) ? 'closed' : 'ask')) // ask | rate | closed
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  function close() {
    try {
      sessionStorage.setItem(dismissKey, '1')
    } catch {
      // Storage blocked; the pop-up may show again on reload.
    }
    setStep('closed')
  }

  async function handleSubmit() {
    if (!rating) return setError('Tap a star to rate.')
    setSending(true)
    setError('')
    try {
      await submitReview({ orderId, rating, comment: comment.trim() })
      onDone()
    } catch (err) {
      console.error(err)
      setError(orderErrorMessage(err))
      setSending(false)
    }
  }

  if (step === 'closed') {
    return (
      <div className="fixed inset-x-0 bottom-0 px-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button type="button" onClick={() => setStep('rate')} className="mx-auto block w-full max-w-md rounded-2xl bg-lto-primary py-3.5 font-bold text-lto-on-primary shadow-lg">
          Rate your order
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-lto-cream/60 px-6 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="relative w-full max-w-sm rounded-xl bg-lto-surface px-6 py-6 text-lto-ink shadow-xl">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute -top-3 -right-3 flex h-9 w-9 items-center justify-center rounded-full bg-lto-surface text-2xl leading-none font-bold text-lto-primary-ink shadow-md"
        >
          ×
        </button>

        {step === 'ask' ? (
          <div className="text-center">
            <p className="font-display text-3xl tracking-wider text-lto-primary-ink uppercase">Order Completed!</p>
            <p className="mt-2 text-sm">Would you like to leave your rating?</p>
            <Stars
              value={rating}
              onChange={(n) => {
                setRating(n)
                setStep('rate')
              }}
            />
            <button type="button" onClick={() => setStep('rate')} className="mt-3 text-sm underline underline-offset-4">
              Give your ratings and comments
            </button>
          </div>
        ) : (
          <div>
            <p className="font-display text-3xl tracking-wider text-lto-primary-ink uppercase">Ratings</p>
            <Stars value={rating} onChange={setRating} />
            <label className="mt-5 block text-sm">
              What are your comments?
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Leave your comments for the vendor here"
                maxLength={300}
                rows={6}
                className="mt-3 w-full rounded-2xl border border-lto-ink px-4 py-3 text-base text-lto-black placeholder:text-lto-ink/50"
              />
            </label>
            {error && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {error}
              </p>
            )}
            <button type="button" onClick={handleSubmit} disabled={sending} className="mt-4 w-full rounded-2xl bg-lto-primary py-3 font-bold text-lto-on-primary disabled:bg-neutral-400">
              {sending ? 'Sending…' : 'Submit'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function sessionStorageGet(key) {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function Stars({ value, onChange }) {
  return (
    <div className="mt-4 flex justify-center gap-2" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => onChange(n)}>
          <StarIcon filled={n <= value} className={`h-11 w-11 ${n <= value ? 'text-yellow-400' : 'text-lto-ink'}`} />
        </button>
      ))}
    </div>
  )
}

function CookingIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 24h32v4a12 12 0 0 1-12 12h-8A12 12 0 0 1 8 28v-4Z" />
      <path d="M4 24h40" />
      <path d="M18 18c0-3 3-3 3-6s-3-3-3-6M26 18c0-3 3-3 3-6s-3-3-3-6" />
    </svg>
  )
}

function BagsIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 16h22l-2 26H8L6 16Z" />
      <path d="M11 16v-3a6 6 0 0 1 12 0v3" />
      <path d="M24 22h18l-2 20H26" />
      <path d="M29 22v-3a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

function CheckIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 25l9 9 19-20" />
    </svg>
  )
}
