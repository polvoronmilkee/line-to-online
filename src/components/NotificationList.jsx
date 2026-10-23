import { useState } from 'react'
import { askForDeviceAlerts, dayLabel, deviceAlertsAllowed, deviceAlertsSupported, notificationMeta } from '../services/notificationService.js'
import { useNotifications } from './notificationsContext.js'

// The notifications list, as in the client's screen: grouped by day, one
// bullet per notification with "Shop name • time • date" under it. Used on
// both the customer and vendor pages. Tapping one opens what it's about.
export default function NotificationList() {
  const { notifications, status, unread, reload, markAllRead, open } = useNotifications()
  const [alerts, setAlerts] = useState(() => (deviceAlertsAllowed() ? 'granted' : 'default'))

  const groups = []
  for (const n of notifications) {
    const label = dayLabel(n.sentAt)
    if (groups.at(-1)?.label !== label) groups.push({ label, items: [] })
    groups.at(-1).items.push(n)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        {deviceAlertsSupported() && alerts !== 'granted' && (
          <button
            type="button"
            onClick={async () => setAlerts(await askForDeviceAlerts())}
            disabled={alerts === 'denied'}
            className="font-semibold text-lto-primary-ink underline underline-offset-4 disabled:text-neutral-400 disabled:no-underline"
          >
            {alerts === 'denied' ? 'Alerts are blocked in your browser settings' : 'Turn on alerts'}
          </button>
        )}
        {unread > 0 && (
          <button type="button" onClick={markAllRead} className="ml-auto font-semibold text-lto-ink underline underline-offset-4">
            Mark all as read
          </button>
        )}
      </div>

      {status === 'loading' && <p className="py-10 text-center text-neutral-500">Loading…</p>}
      {status === 'error' && (
        <p className="py-10 text-center text-neutral-600">
          We couldn’t load your notifications.{' '}
          <button type="button" onClick={reload} className="font-semibold text-lto-primary-ink underline">
            Try again
          </button>
        </p>
      )}
      {status === 'ready' && notifications.length === 0 && (
        <p className="py-10 text-center text-neutral-500">No notifications yet. Updates about your orders will show up here.</p>
      )}

      {groups.map((group) => (
        <section key={group.label} className="mt-6 sm:mt-8">
          <h2 className="font-sans text-lg font-semibold tracking-normal text-lto-primary-ink/45 sm:text-2xl">{group.label}</h2>
          <ul className="mt-2 space-y-4 sm:mt-3 sm:space-y-5">
            {group.items.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => open(n)} className="flex w-full gap-3 rounded-xl text-left sm:gap-4">
                  <span className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full sm:mt-3 ${n.isRead ? 'bg-lto-black' : 'bg-lto-primary-ink'}`} aria-hidden="true" />
                  <span className="min-w-0 flex-1 break-words">
                    <span className={`block text-base leading-snug text-lto-black sm:text-xl ${n.isRead ? '' : 'font-semibold'}`}>
                      {n.title}
                      {!n.isRead && <span className="sr-only"> (unread)</span>}
                    </span>
                    {n.body && <span className="block text-sm text-neutral-600">{n.body}</span>}
                    <span className="mt-0.5 block font-serif text-xs text-neutral-500 sm:text-base">{notificationMeta(n)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
