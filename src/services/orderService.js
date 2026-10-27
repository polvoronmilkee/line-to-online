import { supabase } from '../utils/supabaseClient.js'

// Orders, payments and reviews for both sides. Placing and changing orders
// goes through database functions (place_order, set_order_status, ...),
// which check stock, opening hours and who is allowed to do what.

const PROOF_BUCKET = 'payment-proofs'
export const MAX_PROOF_MB = 5

export const ORDER_STEPS = ['pending', 'preparing', 'ready', 'completed']
export const ACTIVE_STATUSES = ['pending', 'preparing', 'ready']

export const statusLabels = {
  pending: 'Waiting for the stall',
  preparing: 'Preparing',
  ready: 'Ready for pickup',
  completed: 'Picked up',
  rejected: 'Not accepted',
  cancelled: 'Cancelled',
}

const ORDER_FIELDS = `
  id, order_no, status, dining_pref, pickup_at, estimated_ready_at, total_amount, created_at, user_id, stall_id,
  stall:stalls(id, name, logo_url, layout_theme, payment_qr_url),
  customer:profiles(full_name, phone_number),
  items:order_items(id, quantity, unit_price, cutlery_requested, special_note, menu_item:menu_items(name, image_url)),
  payment:payments(method, amount, status, proof_image_url, reference_no, paid_at, verified_at),
  review:reviews(rating, comment)
`

// One-to-one embeds can come back as an object or a one-item list.
const one = (value) => (Array.isArray(value) ? (value[0] ?? null) : value)

const toOrder = (row) => {
  const payment = one(row.payment)
  const review = one(row.review)
  return {
    id: row.id,
    orderNo: row.order_no,
    status: row.status,
    diningPref: row.dining_pref,
    pickupAt: new Date(row.pickup_at),
    readyAt: row.estimated_ready_at && new Date(row.estimated_ready_at),
    total: Number(row.total_amount),
    createdAt: new Date(row.created_at),
    userId: row.user_id,
    stallId: row.stall_id,
    stall: row.stall && {
      id: row.stall.id,
      name: row.stall.name,
      logoUrl: row.stall.logo_url,
      color: row.stall.layout_theme,
      paymentQrUrl: row.stall.payment_qr_url,
    },
    customerName: row.customer?.full_name ?? 'Customer',
    customerPhone: row.customer?.phone_number ?? null,
    items: (row.items ?? []).map((item) => ({
      id: item.id,
      name: item.menu_item?.name ?? 'Item',
      imageUrl: item.menu_item?.image_url ?? null,
      quantity: item.quantity,
      price: Number(item.unit_price),
      cutlery: item.cutlery_requested,
      note: item.special_note,
    })),
    payment: payment && {
      method: payment.method,
      amount: Number(payment.amount),
      status: payment.status,
      proofPath: payment.proof_image_url,
      referenceNo: payment.reference_no,
      paidAt: payment.paid_at && new Date(payment.paid_at),
      verifiedAt: payment.verified_at && new Date(payment.verified_at),
    },
    review: review && { rating: review.rating, comment: review.comment },
  }
}

function check({ data, error }) {
  if (error) throw error
  return data
}

// The database's own messages ("Only 2 Burger left.") are written for
// customers, so show those; anything else gets a generic message.
export function orderErrorMessage(error) {
  if (error?.code === 'P0001' && error.message) return error.message
  return 'Something went wrong. Check your connection and try again.'
}

// --- Customer ---

// lines: [{ menuItemId, quantity, cutlery, note }]. Returns the new order id.
export async function placeOrder({ stallId, pickupAt, diningPref, paymentMethod, lines }) {
  return check(
    await supabase.rpc('place_order', {
      p_stall_id: stallId,
      p_pickup_at: pickupAt.toISOString(),
      p_items: lines.map((line) => ({
        menu_item_id: line.menuItemId,
        quantity: line.quantity,
        cutlery_requested: line.cutlery,
        special_note: line.note || null,
      })),
      p_dining_pref: diningPref,
      p_payment_method: paymentMethod,
    }),
  )
}

export async function getOrder(id) {
  const row = check(await supabase.from('orders').select(ORDER_FIELDS).eq('id', id).maybeSingle())
  return row && toOrder(row)
}

export async function listMyOrders(userId) {
  const rows = check(
    await supabase.from('orders').select(ORDER_FIELDS).eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
  )
  return rows.map(toOrder)
}

// Customers can cancel only before the stall accepts the order: within
// CANCEL_MINUTES of placing it, or again once NO_RESPONSE_MINUTES pass without
// the stall accepting it. The database enforces the same limits.
export const CANCEL_MINUTES = 2
export const NO_RESPONSE_MINUTES = 10

const minutesAfterPlacing = (order, minutes) => new Date(order.createdAt.getTime() + minutes * 60_000)
export const cancelDeadline = (order) => minutesAfterPlacing(order, CANCEL_MINUTES)
export const noResponseAt = (order) => minutesAfterPlacing(order, NO_RESPONSE_MINUTES)

export async function cancelOrder(id) {
  check(await supabase.rpc('set_order_status', { p_order_id: id, p_status: 'cancelled' }))
}

export function checkProofPhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Choose a JPG or PNG screenshot.'
  if (file.size > MAX_PROOF_MB * 1024 * 1024) return `The photo must be under ${MAX_PROOF_MB} MB.`
  return ''
}

// Uploads the payment screenshot to the customer's private folder and sends
// it to the stall for checking.
export async function submitPaymentProof({ userId, orderId, file, referenceNo }) {
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${userId}/${orderId}/proof-${Date.now()}.${ext}`
  check(await supabase.storage.from(PROOF_BUCKET).upload(path, file, { contentType: file.type }))
  check(
    await supabase.rpc('submit_payment_proof', {
      p_order_id: orderId,
      p_proof_path: path,
      p_reference_no: referenceNo || null,
    }),
  )
}

export async function submitReview({ orderId, rating, comment }) {
  check(await supabase.from('reviews').insert({ order_id: orderId, rating, comment: comment || null }))
}

// Opening hours and closures, for offering pickup times at checkout.
export async function getStallSchedule(stallId) {
  const [stall, hours, closures] = await Promise.all([
    supabase.from('stalls').select('id, name, is_open, layout_theme, logo_url, payment_qr_url').eq('id', stallId).maybeSingle().then(check),
    supabase.from('operating_schedules').select('day_of_week, open_time, close_time').eq('stall_id', stallId).then(check),
    supabase.from('scheduled_closures').select('starts_at, ends_at').eq('stall_id', stallId).gt('ends_at', new Date().toISOString()).then(check),
  ])
  return {
    stall,
    hours,
    closures: closures.map((c) => ({ startsAt: new Date(c.starts_at), endsAt: new Date(c.ends_at) })),
  }
}

// --- Vendor ---

export async function listStallOrders(stallId) {
  // Everything still in progress, plus what finished in the last day.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const rows = check(
    await supabase
      .from('orders')
      .select(ORDER_FIELDS)
      .eq('stall_id', stallId)
      .or(`status.in.(${ACTIVE_STATUSES.join(',')}),created_at.gte."${since}"`)
      .order('pickup_at', { ascending: true }),
  )
  return rows.map(toOrder)
}

export async function setOrderStatus(id, status) {
  check(await supabase.rpc('set_order_status', { p_order_id: id, p_status: status }))
}

export async function reviewPayment(orderId, approved) {
  check(await supabase.rpc('review_payment', { p_order_id: orderId, p_approved: approved }))
}

// Payment photos are private; this link works for 10 minutes.
export async function proofPhotoUrl(path) {
  const { signedUrl } = check(await supabase.storage.from(PROOF_BUCKET).createSignedUrl(path, 600))
  return signedUrl
}

// --- Live updates ---

let channelCount = 0

// Calls onChange when the order or its payment changes. Returns a stop function.
export function watchOrder(orderId, onChange) {
  const channel = supabase
    .channel(`order-${orderId}-${++channelCount}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'payments', filter: `order_id=eq.${orderId}` }, onChange)
    .subscribe()
  return () => supabase.removeChannel(channel)
}

// Calls onChange when any of the stall's orders or their payments change.
export function watchStallOrders(stallId, onChange) {
  const channel = supabase
    .channel(`stall-orders-${stallId}-${++channelCount}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `stall_id=eq.${stallId}` }, onChange)
    // Payments have no stall column; the access rules only send this stall's.
    .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, onChange)
    .subscribe()
  return () => supabase.removeChannel(channel)
}

// --- Formatting ---

// "#Q0001", as on the client's order screens.
export const formatOrderNo = (orderNo) => `#Q${String(orderNo).padStart(4, '0')}`

export const peso = (amount) => `₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const formatTime = (date) => date.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })

export function formatPickup(date) {
  const today = new Date()
  const sameDay = date.toDateString() === today.toDateString()
  return sameDay ? `Today, ${formatTime(date)}` : `${date.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}, ${formatTime(date)}`
}
