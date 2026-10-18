import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import CustomerPage, { PageMessage } from '../components/customer/CustomerPage.jsx'
import { StarIcon } from '../components/customer/Icons.jsx'
import { useSession } from '../hooks/useSession.js'
import {
  ORDER_STEPS,
  cancelOrder,
  checkProofPhoto,
  formatPickup,
  formatTime,
  getOrder,
  orderErrorMessage,
  peso,
  statusLabels,
  submitPaymentProof,
  submitReview,
  watchOrder,
} from '../services/orderService.js'

const STEP_LABELS = { pending: 'Placed', preparing: 'Preparing', ready: 'Ready', completed: 'Picked up' }

// One order, updating live as the stall accepts, prepares and hands it over.
export default function OrderTracking() {
  const { orderId } = useParams()
  const { user } = useSession()
  const [order, setOrder] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | missing | error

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
      <CustomerPage active="cart">
        {status === 'loading' && <PageMessage>Loading your order…</PageMessage>}
        {status === 'missing' && <PageMessage>We couldn’t find this order.</PageMessage>}
        {status === 'error' && (
          <PageMessage onRetry={() => load()}>We couldn’t load your order. Check your connection.</PageMessage>
        )}
      </CustomerPage>
    )
  }

  const stopped = order.status === 'rejected' || order.status === 'cancelled'

  return (
    <CustomerPage active="cart">
      <div className="mx-auto max-w-2xl">
        <Link to="/orders" className="mt-6 inline-block text-sm font-semibold text-lto-orange hover:underline lg:mt-10">
          ← My orders
        </Link>

        <section className="mt-3 rounded-2xl bg-white p-5 text-center shadow-sm">
          <p className="text-xs tracking-widest text-neutral-500 uppercase">Order number</p>
          <p className="font-display text-6xl leading-none tracking-wider text-lto-orange">#{order.orderNo}</p>
          <p className="mt-1 text-sm font-semibold text-lto-black">{order.stall?.name}</p>
          <p className={`mt-3 text-lg font-bold ${stopped ? 'text-red-700' : order.status === 'ready' ? 'text-green-700' : 'text-lto-black'}`}>
            {statusLabels[order.status]}
          </p>
          {order.status === 'ready' && <p className="text-sm text-neutral-600">Show this number at the stall to get your food.</p>}
          {order.status === 'rejected' && <p className="text-sm text-neutral-600">The stall couldn’t take this order. Nothing was charged.</p>}
          {!stopped && <StatusSteps current={order.status} />}
          {!stopped && order.status !== 'completed' && (
            <p className="mt-3 text-sm text-neutral-600">
              Pickup: <span className="font-semibold">{formatPickup(order.pickupAt)}</span>
              {order.readyAt && ` • ready by about ${formatTime(order.readyAt)}`}
            </p>
          )}
        </section>

        {order.payment && !stopped && <PaymentCard order={order} userId={user.id} onChange={load} />}

        <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-sans text-base font-bold tracking-normal text-lto-black">
            {order.diningPref === 'dine_in' ? 'Dine-in' : 'Take-out'}
          </h2>
          <ul className="mt-2 space-y-2">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 text-sm">
                <span>
                  <span className="font-bold">{item.quantity}×</span> {item.name}
                  <span className="block text-xs text-neutral-500">
                    {item.cutlery ? 'With utensils' : 'No utensils'}
                    {item.note && ` • “${item.note}”`}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">{peso(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-neutral-200 pt-3 font-bold">
            <span>TOTAL</span>
            <span>{peso(order.total)}</span>
          </div>
        </section>

        {order.status === 'pending' && <CancelButton orderId={order.id} onDone={load} />}
        {order.status === 'completed' && <ReviewCard order={order} onDone={load} />}
      </div>
    </CustomerPage>
  )
}

function StatusSteps({ current }) {
  const reached = ORDER_STEPS.indexOf(current)
  return (
    <ol className="mt-4 flex items-start justify-between gap-1">
      {ORDER_STEPS.map((step, index) => (
        <li key={step} className="flex flex-1 flex-col items-center gap-1 text-[0.7rem] sm:text-xs">
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
              index <= reached ? 'bg-lto-orange text-white' : 'bg-neutral-200 text-neutral-500'
            }`}
            aria-current={index === reached ? 'step' : undefined}
          >
            {index + 1}
          </span>
          <span className={index <= reached ? 'font-semibold text-lto-black' : 'text-neutral-500'}>{STEP_LABELS[step]}</span>
        </li>
      ))}
    </ol>
  )
}

// Cash: pay at pickup. QR: scan the stall's QR, then send a screenshot.
function PaymentCard({ order, userId, onChange }) {
  const { payment } = order
  const [file, setFile] = useState(null)
  const [referenceNo, setReferenceNo] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const statusText = {
    pending: payment.method === 'qr' ? (payment.proofPath ? 'Proof sent. The stall is checking it.' : 'Waiting for your payment proof.') : `Pay ${peso(payment.amount)} at pickup.`,
    verified: 'Paid ✓',
    rejected: 'The stall couldn’t confirm your payment. Check the amount and send a new screenshot.',
  }[payment.status]

  const needsProof = payment.method === 'qr' && payment.status !== 'verified' && (!payment.proofPath || payment.status === 'rejected')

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
    <section className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-sans text-base font-bold tracking-normal text-lto-black">
          {payment.method === 'qr' ? 'Payment via QR code' : 'Cash upon pick-up'}
        </h2>
        <span className="font-bold text-lto-orange">{peso(payment.amount)}</span>
      </div>
      <p className={`mt-1 text-sm ${payment.status === 'verified' ? 'font-semibold text-green-700' : payment.status === 'rejected' ? 'text-red-700' : 'text-neutral-600'}`}>
        {statusText}
      </p>

      {needsProof && (
        <form onSubmit={handleSend} className="mt-3 space-y-3">
          {order.stall?.paymentQrUrl && (
            <img src={order.stall.paymentQrUrl} alt={`${order.stall.name} payment QR code`} className="mx-auto max-h-72 rounded-xl border border-neutral-200" />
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
              className="mt-1 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-lto-peach file:px-3 file:py-2 file:font-semibold file:text-lto-orange"
            />
          </label>
          <label className="block text-sm font-medium">
            Reference number <span className="font-normal text-neutral-500">(optional)</span>
            <input
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              maxLength={40}
              className="mt-1 w-full rounded-xl border-[1.5px] border-lto-orange/50 px-3 py-2.5 text-base"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={sending}
            className="w-full rounded-xl bg-lto-orange py-3 text-sm font-semibold text-white disabled:bg-neutral-400"
          >
            {sending ? 'Sending…' : 'Send payment proof'}
          </button>
        </form>
      )}
    </section>
  )
}

function CancelButton({ orderId, onDone }) {
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')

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
    <div className="mt-4 text-center">
      {confirming ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="font-semibold text-lto-black">Cancel this order?</p>
          <div className="mt-3 flex gap-3">
            <button type="button" onClick={() => setConfirming(false)} className="h-11 flex-1 rounded-xl border border-neutral-300 bg-white text-sm">
              Keep it
            </button>
            <button type="button" onClick={handleCancel} className="h-11 flex-1 rounded-xl bg-red-600 text-sm font-semibold text-white">
              Cancel order
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="text-sm font-semibold text-red-700 hover:underline">
          Cancel order
        </button>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
      <p className="mt-1 text-xs text-neutral-500">You can cancel until the stall starts preparing it.</p>
    </div>
  )
}

// "How was it?" after pickup, or the review already given.
function ReviewCard({ order, onDone }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (order.review) {
    return (
      <section className="mt-4 rounded-2xl bg-white p-4 text-center shadow-sm">
        <p className="text-sm text-neutral-600">You rated this order</p>
        <Stars value={order.review.rating} />
        {order.review.comment && <p className="mt-1 text-sm text-neutral-700">“{order.review.comment}”</p>}
      </section>
    )
  }

  async function handleSend(event) {
    event.preventDefault()
    if (!rating) return setError('Tap a star to rate.')
    setSending(true)
    setError('')
    try {
      await submitReview({ orderId: order.id, rating, comment: comment.trim() })
      onDone()
    } catch (err) {
      console.error(err)
      setError(orderErrorMessage(err))
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSend} className="mt-4 rounded-2xl bg-white p-4 text-center shadow-sm">
      <h2 className="font-sans text-base font-bold tracking-normal text-lto-black">How was your order?</h2>
      <Stars value={rating} onChange={setRating} />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Tell the stall what you think (optional)"
        maxLength={300}
        rows={3}
        className="mt-3 w-full rounded-xl border-[1.5px] border-lto-orange/50 px-3 py-2 text-sm"
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending} className="mt-3 w-full rounded-xl bg-lto-orange py-3 text-sm font-semibold text-white disabled:bg-neutral-400">
        {sending ? 'Sending…' : 'Submit rating'}
      </button>
    </form>
  )
}

function Stars({ value, onChange }) {
  return (
    <div className="mt-2 flex justify-center gap-1" role={onChange ? 'radiogroup' : undefined} aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => onChange(n)}>
            <StarIcon filled={n <= value} className={`h-9 w-9 ${n <= value ? 'text-yellow-400' : 'text-neutral-300'}`} />
          </button>
        ) : (
          <StarIcon key={n} filled={n <= value} className={`h-7 w-7 ${n <= value ? 'text-yellow-400' : 'text-neutral-300'}`} />
        ),
      )}
    </div>
  )
}
