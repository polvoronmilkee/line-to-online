import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import CustomerPage, { PageMessage, SectionTitle } from '../components/customer/CustomerPage.jsx'
import { useSession } from '../hooks/useSession.js'
import { ACTIVE_STATUSES, formatOrderNo, formatPickup, listMyOrders, peso, statusLabels } from '../services/orderService.js'

// The customer's orders: the ones still in progress first, then past ones.
export default function MyOrders() {
  const { user } = useSession()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('loading')

  const load = useCallback(async () => {
    try {
      setOrders(await listMyOrders(user.id))
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [user.id])

  useEffect(() => {
    load()
  }, [load])

  const active = orders.filter((o) => ACTIVE_STATUSES.includes(o.status))
  const past = orders.filter((o) => !ACTIVE_STATUSES.includes(o.status))

  return (
    <CustomerPage active="cart" back>
      <h1 className="mt-5 text-2xl text-lto-primary-ink sm:mt-6 sm:text-3xl lg:mt-10 lg:text-4xl">My orders</h1>

      {status === 'loading' && <PageMessage>Loading your orders…</PageMessage>}
      {status === 'error' && <PageMessage onRetry={() => load()}>We couldn’t load your orders. Check your connection.</PageMessage>}
      {status === 'ready' && orders.length === 0 && (
        <PageMessage>
          You haven’t ordered yet.{' '}
          <Link to="/home" className="font-semibold text-lto-primary-ink underline">
            Find something to eat
          </Link>
        </PageMessage>
      )}

      {active.length > 0 && <OrderList title="in progress" orders={active} />}
      {past.length > 0 && <OrderList title="past orders" orders={past} />}
    </CustomerPage>
  )
}

function OrderList({ title, orders }) {
  return (
    <section className="mt-5">
      <SectionTitle>{title}</SectionTitle>
      <ul className="grid gap-3 md:grid-cols-2">
        {orders.map((order) => (
          <li key={order.id}>
            {/* Stall name leads; the order number is a small label under it. */}
            <Link
              to={`/orders/${order.id}`}
              className="flex items-start gap-3 rounded-2xl border-[1.5px] border-lto-navy/30 bg-lto-surface p-3 shadow-sm transition hover:shadow-md sm:p-4"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-lto-black sm:text-base">{order.stall?.name}</span>
                <span className="block text-xs font-semibold tracking-wide text-lto-primary-ink">Order {formatOrderNo(order.orderNo)}</span>
                <span className="mt-0.5 block text-xs text-neutral-500">
                  {formatPickup(order.pickupAt)} • <span className="font-semibold text-lto-primary-ink">{peso(order.total)}</span>
                </span>
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold sm:px-2.5 sm:py-1 sm:text-xs ${
                  order.status === 'ready'
                    ? 'bg-green-100 text-green-800'
                    : order.status === 'rejected' || order.status === 'cancelled'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-lto-primary-soft text-lto-primary-ink'
                }`}
              >
                {statusLabels[order.status]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
