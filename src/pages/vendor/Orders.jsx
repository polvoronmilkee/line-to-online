import { useCallback, useEffect, useState } from 'react'
import VendorPage from '../../components/vendor/VendorPage.jsx'
import { useVendor } from '../../hooks/useVendor.js'
import {
  formatOrderNo,
  formatPickup,
  formatTime,
  listStallOrders,
  orderErrorMessage,
  peso,
  proofPhotoUrl,
  reviewPayment,
  setOrderStatus,
  watchStallOrders,
} from '../../services/orderService.js'

const SECTIONS = [
  { status: 'pending', title: 'New orders', empty: 'No new orders.' },
  { status: 'preparing', title: 'Preparing', empty: 'Nothing being prepared.' },
  { status: 'ready', title: 'Ready for pickup', empty: 'Nothing waiting for pickup.' },
]

// Next steps for each status: [new status, button label, style].
const ACTIONS = {
  pending: [
    ['preparing', 'Accept', 'primary'],
    ['rejected', 'Reject', 'danger'],
  ],
  preparing: [['ready', 'Mark ready', 'primary']],
  ready: [['completed', 'Picked up', 'primary']],
}

// Incoming orders, live. The vendor accepts, prepares and hands them over,
// and checks QR payment screenshots.
export default function Orders() {
  const { stall } = useVendor()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('loading')

  const load = useCallback(async () => {
    try {
      setOrders(await listStallOrders(stall.id))
      setStatus('ready')
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }, [stall.id])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => watchStallOrders(stall.id, () => load()), [stall.id, load])

  const finished = orders.filter((o) => !SECTIONS.some((s) => s.status === o.status))

  return (
    <VendorPage title="Orders">
      {status === 'loading' && <p className="py-10 text-center text-neutral-500">Loading orders…</p>}
      {status === 'error' && (
        <div className="py-10 text-center">
          <p className="text-neutral-700">We couldn’t load your orders.</p>
          <button type="button" onClick={load} className="mt-3 rounded-xl bg-lto-primary px-5 py-2.5 text-sm font-bold text-lto-on-primary">
            Try again
          </button>
        </div>
      )}

      {status === 'ready' && (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            {SECTIONS.map((section) => {
              const list = orders.filter((o) => o.status === section.status)
              return (
                <section key={section.status}>
                  <h2 className="mb-3 flex items-center gap-2 font-sans text-lg font-bold tracking-normal text-lto-black">
                    {section.title}
                    <span className="rounded-full bg-lto-primary px-2 py-0.5 text-xs text-lto-on-primary">{list.length}</span>
                  </h2>
                  {list.length === 0 ? (
                    <p className="rounded-2xl border-[1.5px] border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">
                      {section.empty}
                    </p>
                  ) : (
                    <ul className="space-y-3">
                      {list.map((order) => (
                        <OrderCard key={order.id} order={order} onChange={load} />
                      ))}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>

          {finished.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 font-sans text-lg font-bold tracking-normal text-lto-black">Finished in the last day</h2>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {finished.map((order) => (
                  <li key={order.id} className="flex items-center justify-between rounded-xl bg-lto-surface px-4 py-3 text-sm shadow-sm">
                    <span>
                      <span className="font-bold">{formatOrderNo(order.orderNo)}</span> {order.customerName}
                    </span>
                    <span className={order.status === 'completed' ? 'text-green-700' : 'text-red-700'}>
                      {{ completed: 'Picked up', rejected: 'Rejected', cancelled: 'Cancelled' }[order.status]}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </VendorPage>
  )
}

function OrderCard({ order, onChange }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [proofUrl, setProofUrl] = useState(null)

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
      onChange()
    } catch (err) {
      console.error(err)
      setError(orderErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function showProof() {
    try {
      setProofUrl(await proofPhotoUrl(order.payment.proofPath))
    } catch {
      setError('We couldn’t open the payment screenshot.')
    }
  }

  const { payment } = order

  return (
    <li className="rounded-2xl border-[1.5px] border-lto-primary-line/40 bg-lto-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-3xl leading-none tracking-wider text-lto-primary-ink">{formatOrderNo(order.orderNo)}</p>
          <p className="mt-1 font-semibold text-lto-black">{order.customerName}</p>
        </div>
        <div className="text-right text-xs text-neutral-600">
          <p className="font-semibold text-lto-black">{formatPickup(order.pickupAt)}</p>
          <p>{order.diningPref === 'dine_in' ? 'Dine-in' : 'Take-out'}</p>
          <p>Ordered {formatTime(order.createdAt)}</p>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5 border-t border-neutral-100 pt-3 text-sm">
        {order.items.map((item) => (
          <li key={item.id}>
            <span className="font-bold">{item.quantity}×</span> {item.name}
            <span className="block text-xs text-neutral-500">
              {item.cutlery ? 'With utensils' : 'No utensils'}
              {item.note && ` • “${item.note}”`}
            </span>
          </li>
        ))}
      </ul>

      {payment && (
        <div className="mt-3 rounded-xl bg-lto-primary-soft/60 p-3 text-sm">
          <div className="flex justify-between gap-2">
            <span className="font-semibold">{payment.method === 'qr' ? 'QR payment' : 'Cash on pickup'}</span>
            <span className="font-bold">{peso(payment.amount)}</span>
          </div>
          <p className={`text-xs ${payment.status === 'verified' ? 'font-semibold text-green-700' : payment.status === 'rejected' ? 'text-red-700' : 'text-neutral-600'}`}>
            {payment.status === 'verified'
              ? 'Paid ✓'
              : payment.status === 'rejected'
                ? 'Proof rejected; waiting for a new one'
                : payment.method === 'qr'
                  ? payment.proofPath
                    ? `Proof sent${payment.referenceNo ? ` • Ref ${payment.referenceNo}` : ''}`
                    : 'Waiting for the customer’s screenshot'
                  : 'Collect at pickup'}
          </p>

          {payment.status === 'pending' && payment.proofPath && (
            <div className="mt-2">
              {proofUrl ? (
                <a href={proofUrl} target="_blank" rel="noreferrer">
                  <img src={proofUrl} alt="Payment screenshot" className="max-h-64 rounded-lg border border-neutral-200" />
                </a>
              ) : (
                <button type="button" onClick={showProof} className="text-xs font-semibold text-lto-primary-ink underline">
                  View screenshot
                </button>
              )}
            </div>
          )}

          {payment.status === 'pending' && (payment.method === 'cash' ? order.status === 'ready' : payment.proofPath) && (
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => reviewPayment(order.id, true))}
                className="flex-1 rounded-lg bg-[#15803d] py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {payment.method === 'cash' ? 'Mark paid' : 'Confirm payment'}
              </button>
              {payment.method === 'qr' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(() => reviewPayment(order.id, false))}
                  className="flex-1 rounded-lg border border-red-300 bg-lto-surface py-2 text-xs font-semibold text-red-700 disabled:opacity-60"
                >
                  Not received
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-3 flex gap-2">
        {(ACTIONS[order.status] ?? []).map(([next, label, style]) => (
          <button
            key={next}
            type="button"
            disabled={busy}
            onClick={() => run(() => setOrderStatus(order.id, next))}
            className={`flex-1 rounded-xl py-2.5 text-sm font-bold disabled:opacity-60 ${
              style === 'danger' ? 'border-[1.5px] border-red-300 text-red-700' : 'bg-lto-primary text-lto-on-primary'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </li>
  )
}
