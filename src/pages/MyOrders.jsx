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
    <CustomerPage active="cart">
      <h1 className="mt-6 text-3xl text-lto-primary-ink lg:mt-10 lg:text-4xl">My orders</h1>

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
      <ul className="grid gap-3 lg:grid-cols-2">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              to={`/orders/${order.id}`}
              className="flex items-center gap-4 rounded-2xl border-[1.5px] border-lto-navy/30 bg-lto-surface p-4 shadow-sm transition hover:shadow-md"
            >
              <span className="font-display text-3xl leading-none tracking-wider text-lto-primary-ink">{formatOrderNo(order.orderNo)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-lto-black">{order.stall?.name}</span>
                <span className="block text-xs text-neutral-500">
                  {formatPickup(order.pickupAt)} • {peso(order.total)}
                </span>
              </span>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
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
