import { useState } from 'react'
import { askForDeviceAlerts, deviceAlertsAllowed, deviceAlertsSupported, timeAgo } from '../services/notificationService.js'
import { useNotifications } from './notificationsContext.js'

// The notifications list, for both the customer and vendor pages. Newest
// first; unread ones are highlighted. Tapping one opens what it's about.
export default function NotificationList() {
  const { notifications, status, unread, reload, markAllRead, open, remove } = useNotifications()
  const [alerts, setAlerts] = useState(() => (deviceAlertsAllowed() ? 'granted' : 'default'))

  async function turnOnAlerts() {
    setAlerts(await askForDeviceAlerts())
  }

  return (
    <div className="mx-auto max-w-2xl">
      {deviceAlertsSupported() && alerts !== 'granted' && (
        <div className="mb-4 rounded-2xl bg-lto-peach p-4 text-sm">
          <p className="font-semibold text-lto-black">Get alerts outside the app</p>
          <p className="mt-0.5 text-neutral-600">
            {alerts === 'denied'
              ? 'Alerts are blocked. Allow notifications for this site in your browser settings.'
              : 'Get a phone or browser alert when your order is ready, even while you’re in another app.'}
          </p>
          {alerts !== 'denied' && (
            <button type="button" onClick={turnOnAlerts} className="mt-2 rounded-lg bg-lto-orange px-4 py-2 font-semibold text-white">
              Turn on alerts
            </button>
          )}
        </div>
      )}

      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-neutral-600">{unread > 0 ? `${unread} unread` : 'All caught up'}</p>
        {unread > 0 && (
          <button type="button" onClick={markAllRead} className="text-sm font-semibold text-lto-orange hover:underline">
            Mark all as read
          </button>
        )}
      </div>

      {status === 'loading' && <p className="py-10 text-center text-sm text-neutral-500">Loading…</p>}
      {status === 'error' && (
        <p className="py-10 text-center text-sm text-neutral-600">
          We couldn’t load your notifications.{' '}
          <button type="button" onClick={reload} className="font-semibold text-lto-orange underline">
            Try again
          </button>
        </p>
      )}
      {status === 'ready' && notifications.length === 0 && (
        <p className="py-10 text-center text-sm text-neutral-500">No notifications yet. Updates about your orders will show up here.</p>
      )}

      <ul className="space-y-2">
        {notifications.map((n) => (
          <li key={n.id} className={`flex items-start gap-2 rounded-2xl p-3 shadow-sm ${n.isRead ? 'bg-white' : 'bg-lto-peach'}`}>
            <button type="button" onClick={() => open(n)} className="flex min-w-0 flex-1 gap-3 text-left">
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.isRead ? 'bg-transparent' : 'bg-lto-orange'}`} aria-hidden="true" />
              <span className="min-w-0">
                <span className={`block text-sm text-lto-black ${n.isRead ? '' : 'font-bold'}`}>{n.title}</span>
                {n.body && <span className="block text-xs text-neutral-600">{n.body}</span>}
                <span className="mt-0.5 block text-[0.7rem] text-neutral-500">
                  {timeAgo(n.sentAt)}
                  {!n.isRead && <span className="sr-only"> (unread)</span>}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => remove(n.id)}
              aria-label="Delete notification"
              className="h-8 w-8 shrink-0 rounded-full text-lg leading-none text-neutral-400 hover:bg-white hover:text-red-700"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
