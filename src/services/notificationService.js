import { supabase } from '../utils/supabaseClient.js'

// Notifications are created by the database (new order, order ready,
// payment checked, low stock, ...). The app lists them, marks them read and
// listens for new ones live.

const FIELDS = 'id, type, title, body, is_read, sent_at, order_id, stall_id, menu_item_id, stall:stalls(name)'

const toNotification = (row) => ({
  id: row.id,
  type: row.type,
  title: row.title,
  body: row.body,
  isRead: row.is_read,
  sentAt: new Date(row.sent_at),
  orderId: row.order_id,
  stallId: row.stall_id,
  // Live updates don't include the stall's name; the list reloads to get it.
  stallName: row.stall?.name ?? null,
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

// "Today", "Yesterday" or a date, for grouping the list.
export function dayLabel(date, now = new Date()) {
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return date.toLocaleDateString('en-PH', { weekday: 'long', month: 'short', day: 'numeric' })
}

// "Shop name • 2:15 PM • Oct 18, 2026", as in the client's screen.
export function notificationMeta(notification) {
  const time = notification.sentAt.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })
  const date = notification.sentAt.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
  return [notification.stallName, time, date].filter(Boolean).join(' • ')
}

// --- Device alerts ---
// The phone's or browser's own notifications. Needs the user's permission,
// asked from the notifications page. Once allowed, this device subscribes to
// push alerts: the database sends each new notification to it through the
// send-push function, so alerts arrive even when the app is closed.

// The public half of the push (VAPID) key pair. The private half is a secret
// of the send-push function.
const PUSH_PUBLIC_KEY = 'BMVcC8MNoKlQeTiZAG0m6Ypah_oz4q1tJHIFWeb3UXp6jh9vP4zAhwnCVa3Y65IpahPhDDxC5lb3IJxnUPMfs7M'

export const deviceAlertsSupported = () => typeof window !== 'undefined' && 'Notification' in window

export const deviceAlertsAllowed = () => deviceAlertsSupported() && Notification.permission === 'granted'

const pushSupported = () => deviceAlertsSupported() && 'serviceWorker' in navigator && 'PushManager' in window

// True once this device's push subscription is saved for the signed-in user.
let pushReady = false

export async function askForDeviceAlerts() {
  if (!deviceAlertsSupported()) return 'unsupported'
  const permission = await Notification.requestPermission()
  if (permission === 'granted') startPushAlerts()
  return permission
}

// Subscribes this device to push alerts and saves it for the signed-in user.
// Called on sign-in too, so a shared device alerts whoever is signed in.
export async function startPushAlerts() {
  pushReady = false
  if (!pushSupported() || !deviceAlertsAllowed()) return
  try {
    // The service worker may still be registering; it isn't there at all in
    // `npm run dev`.
    const registration = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(resolve, 10_000)),
    ])
    if (!registration) return
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: PUSH_PUBLIC_KEY }))
    const { endpoint, keys } = subscription.toJSON()
    check(await supabase.rpc('save_push_subscription', { p_endpoint: endpoint, p_p256dh: keys.p256dh, p_auth: keys.auth }))
    pushReady = true
  } catch {
    // No push here; device alerts still show while the app is open.
  }
}

// Stops push alerts for the signed-in user on this device. Called before
// signing out.
export async function stopPushAlerts() {
  pushReady = false
  if (!pushSupported()) return
  try {
    const registration = await navigator.serviceWorker.getRegistration()
    const subscription = await registration?.pushManager.getSubscription()
    if (subscription) await supabase.rpc('remove_push_subscription', { p_endpoint: subscription.endpoint })
  } catch {
    // Signing out still goes ahead.
  }
}

// For when push isn't available: shows the alert from the open app while it's
// in the background. With push, the service worker shows it instead.
export async function showDeviceAlert(notification, link) {
  if (pushReady || !deviceAlertsAllowed()) return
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
