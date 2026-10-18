import { supabase } from '../utils/supabaseClient.js'

// Notifications are created by the database (new order, order ready,
// payment checked, low stock, ...). The app lists them, marks them read and
// listens for new ones live.

const FIELDS = 'id, type, title, body, is_read, sent_at, order_id, stall_id, menu_item_id'

const toNotification = (row) => ({
  id: row.id,
  type: row.type,
  title: row.title,
  body: row.body,
  isRead: row.is_read,
  sentAt: new Date(row.sent_at),
  orderId: row.order_id,
  stallId: row.stall_id,
  menuItemId: row.menu_item_id,
})

function check({ data, error }) {
  if (error) throw error
  return data
}

export async function listNotifications(userId) {
  const rows = check(
    await supabase.from('notifications').select(FIELDS).eq('user_id', userId).order('sent_at', { ascending: false }).limit(50),
  )
  return rows.map(toNotification)
}

export async function markRead(ids) {
  if (ids.length === 0) return
  check(await supabase.from('notifications').update({ is_read: true }).in('id', ids))
}

export async function deleteNotification(id) {
  check(await supabase.from('notifications').delete().eq('id', id))
}

let channelCount = 0

// Calls onNew with each notification the database creates for this user.
// Returns a stop function.
export function watchNotifications(userId, onNew) {
  const channel = supabase
    .channel(`notifications-${userId}-${++channelCount}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
      (payload) => onNew(toNotification(payload.new)),
    )
    .subscribe()
  return () => supabase.removeChannel(channel)
}

// Where tapping a notification goes, for vendors or customers.
export function notificationLink(notification, isVendor) {
  const { type, orderId, stallId, menuItemId } = notification
  if (isVendor) {
    if (type === 'low_stock') return '/vendor/low-stock'
    if (orderId) return '/vendor/orders'
    return '/vendor'
  }
  if (orderId) return `/orders/${orderId}`
  if (menuItemId && stallId) return `/stall/${stallId}/food/${menuItemId}`
  if (stallId) return `/stall/${stallId}`
  return '/home'
}

export function timeAgo(date, now = new Date()) {
  const minutes = Math.round((now - date) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
}

// --- Device alerts ---
// While the app is in the background, also show the phone's or browser's
// own notification. Needs the user's permission, asked from the
// notifications page. This works while the app is open in a tab or
// installed to the home screen; it doesn't reach a fully closed app.

export const deviceAlertsSupported = () => typeof window !== 'undefined' && 'Notification' in window

export const deviceAlertsAllowed = () => deviceAlertsSupported() && Notification.permission === 'granted'

export async function askForDeviceAlerts() {
  if (!deviceAlertsSupported()) return 'unsupported'
  return Notification.requestPermission()
}

export async function showDeviceAlert(notification, link) {
  if (!deviceAlertsAllowed()) return
  const options = { body: notification.body ?? undefined, icon: '/pwa-192x192.png', tag: notification.id, data: { link } }
  try {
    // Phones only allow notifications through the service worker.
    const registration = await navigator.serviceWorker?.getRegistration()
    if (registration) await registration.showNotification(notification.title, options)
    else new Notification(notification.title, options)
  } catch {
    // Not allowed here; the in-app pop-up still shows.
  }
}
