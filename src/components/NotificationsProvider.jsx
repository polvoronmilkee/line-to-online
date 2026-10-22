import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useSession } from '../hooks/useSession.js'
import {
  deleteNotification,
  listNotifications,
  markRead,
  notificationLink,
  showDeviceAlert,
  startPushAlerts,
  watchNotifications,
} from '../services/notificationService.js'
import { NotificationsContext } from './notificationsContext.js'

const POPUP_SECONDS = 6

// Loads the signed-in user's notifications, keeps the unread count, and
// listens for new ones live: each shows as a pop-up in the app, and as a
// device alert when the app is in the background.
export default function NotificationsProvider({ children }) {
  const session = useSession()
  const userId = session?.user.id
  const navigate = useNavigate()
  const isVendor = useLocation().pathname.startsWith('/vendor')
  const [state, setState] = useState({ userId: null, notifications: [], status: 'loading' })
  const [popups, setPopups] = useState([])

  // Signing in as someone else shows nothing until their list loads.
  const notifications = useMemo(() => (state.userId === userId ? state.notifications : []), [state, userId])
  const status = state.userId === userId ? state.status : 'loading'

  const reload = useCallback(async () => {
    if (!userId) return
    try {
      setState({ userId, notifications: await listNotifications(userId), status: 'ready' })
    } catch {
      setState((current) => ({ ...current, userId, status: 'error' }))
    }
  }, [userId])

  useEffect(() => {
    reload()
  }, [reload])

  // Points this device's push alerts at whoever is signed in.
  useEffect(() => {
    if (userId) startPushAlerts()
  }, [userId])

  useEffect(() => {
    if (!userId) return
    return watchNotifications(userId, (notification) => {
      setState((current) => ({
        ...current,
        notifications: [notification, ...current.notifications.filter((n) => n.id !== notification.id)],
      }))
      setPopups((current) => [...current, notification])
      setTimeout(() => setPopups((current) => current.filter((p) => p.id !== notification.id)), POPUP_SECONDS * 1000)
      if (document.visibilityState === 'hidden') showDeviceAlert(notification, notificationLink(notification, isVendor))
      reload() // fills in the stall's name
    })
  }, [userId, isVendor, reload])

  const value = useMemo(() => {
    const setRead = (ids) =>
      setState((current) => ({
        ...current,
        notifications: current.notifications.map((n) => (ids.includes(n.id) ? { ...n, isRead: true } : n)),
      }))
    return {
      notifications,
      status,
      unread: notifications.filter((n) => !n.isRead).length,
      reload,
      async markAllRead() {
        const ids = notifications.filter((n) => !n.isRead).map((n) => n.id)
        setRead(ids)
        await markRead(ids).catch(() => {})
      },
      // Marks it read and goes where it points.
      open(notification) {
        setPopups((current) => current.filter((p) => p.id !== notification.id))
        if (!notification.isRead) {
          setRead([notification.id])
          markRead([notification.id]).catch(() => {})
        }
        navigate(notificationLink(notification, isVendor))
      },
      async remove(id) {
        setState((current) => ({ ...current, notifications: current.notifications.filter((n) => n.id !== id) }))
        await deleteNotification(id).catch(() => {})
      },
    }
  }, [notifications, status, reload, navigate, isVendor])

  return (
    <NotificationsContext.Provider value={value}>
      {children}
      {popups.length > 0 && (
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
          {popups.slice(-3).map((popup) => (
            <button
              key={popup.id}
              type="button"
              onClick={() => value.open(popup)}
              className="pointer-events-auto w-full max-w-md rounded-2xl border-l-4 border-lto-primary-line bg-lto-surface px-4 py-3 text-left shadow-xl"
            >
              <span className="block text-sm font-bold text-lto-black">{popup.title}</span>
              {popup.body && <span className="block text-xs text-neutral-600">{popup.body}</span>}
            </button>
          ))}
        </div>
      )}
    </NotificationsContext.Provider>
  )
}
