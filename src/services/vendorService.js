import { supabase } from '../utils/supabaseClient.js'

// Reads and writes for the /vendor pages. Rows are mapped to the camelCase
// shapes the pages use, so the column names stay in this file.

const BUCKET = 'stall-assets'
export const MAX_PHOTO_MB = 2
export const MAX_BANNER_MB = 4

export const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const ITEM_FIELDS =
  'id, name, description, ingredients, price, prep_time_minutes, stock_qty, low_stock_threshold, image_url, is_available, allergen_free, category_id, created_at, allergens:menu_item_allergens(allergen_id)'

const toItem = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description ?? '',
  ingredients: row.ingredients ?? '',
  price: Number(row.price),
  prepMinutes: row.prep_time_minutes,
  stock: row.stock_qty,
  lowStockThreshold: row.low_stock_threshold,
  imageUrl: row.image_url,
  isAvailable: row.is_available,
  allergenFree: row.allergen_free,
  categoryId: row.category_id,
  createdAt: row.created_at,
  allergenIds: (row.allergens ?? []).map((entry) => entry.allergen_id),
})

// Only the fields present in `item` are written.
function toItemRow(item) {
  const columns = {
    name: 'name',
    description: 'description',
    ingredients: 'ingredients',
    price: 'price',
    prepMinutes: 'prep_time_minutes',
    stock: 'stock_qty',
    lowStockThreshold: 'low_stock_threshold',
    imageUrl: 'image_url',
    isAvailable: 'is_available',
    allergenFree: 'allergen_free',
    categoryId: 'category_id',
  }
  const row = {}
  for (const [field, column] of Object.entries(columns)) {
    if (field in item) row[column] = item[field]
  }
  return row
}

const toStall = (row) => ({
  id: row.id,
  name: row.name ?? '',
  description: row.description ?? '',
  color: row.layout_theme || '#FF8F4A',
  logoUrl: row.logo_url,
  bannerUrl: row.banner_url,
  isOpen: row.is_open,
  paymentQrUrl: row.payment_qr_url ?? null,
})

function check({ data, error }) {
  if (error) throw error
  return data
}

// An update the database refused (e.g. the login expired) changes no rows
// without an error. Treat that as a failed save so the page doesn't show a
// change that never happened.
function checkSaved(result) {
  const rows = check(result)
  if (!rows || rows.length === 0) throw new Error('No rows were saved')
  return rows
}

// Everything the vendor pages show, or `stall: null` if the vendor hasn't
// set up a stall yet.
export async function loadVendorData(userId) {
  const stallRow = check(await supabase.from('stalls').select('*').eq('owner_id', userId).maybeSingle())
  if (!stallRow) return { stall: null }

  const [items, categories, allergens, hours, closures] = await Promise.all([
    listMenuItems(stallRow.id),
    supabase.from('categories').select('id, name').order('name').then(check),
    supabase.from('allergens').select('id, name').order('name').then(check),
    listBusinessHours(stallRow.id),
    listClosures(stallRow.id),
  ])

  return { stall: toStall(stallRow), menuItems: items, categories, allergens, businessHours: hours, closures }
}

// --- Stall ---

export async function updateStall(stallId, { name, description, color, logoUrl, bannerUrl, isOpen, paymentQrUrl }) {
  const fields = {}
  if (name !== undefined) fields.name = name
  if (description !== undefined) fields.description = description || null
  if (color !== undefined) fields.layout_theme = color
  if (logoUrl !== undefined) fields.logo_url = logoUrl
  if (bannerUrl !== undefined) fields.banner_url = bannerUrl
  if (isOpen !== undefined) fields.is_open = isOpen
  if (paymentQrUrl !== undefined) fields.payment_qr_url = paymentQrUrl
  const row = check(await supabase.from('stalls').update(fields).eq('id', stallId).select('*').single())
  return toStall(row)
}

// Returns a message for a photo that can't be uploaded, or '' if it's fine.
export function checkPhoto(file, maxMb = MAX_PHOTO_MB) {
  if (!file.type.startsWith('image/')) return 'Choose an image file (PNG, JPG or WebP).'
  if (file.size > maxMb * 1024 * 1024) return `The photo must be under ${maxMb} MB.`
  return ''
}

// Files go in the vendor's own folder, which the storage rules require.
export async function uploadStallImage(userId, kind, file) {
  const ext = file.name.split('.').pop()
  const path = `${userId}/${kind}-${Date.now()}.${ext}`
  check(await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type }))
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

// --- Menu items ---

// Removed items stay in the table for past orders, so leave them out here.
async function listMenuItems(stallId) {
  const rows = check(
    await supabase
      .from('menu_items')
      .select(ITEM_FIELDS)
      .eq('stall_id', stallId)
      .is('archived_at', null)
      .order('created_at', { ascending: false })
  )
  return rows.map(toItem)
}

// Creates or updates an item, then sets its allergen tags when
// `allergenIds` is given. Only the fields present in `item` are written, so
// stock or availability changed elsewhere isn't overwritten. Returns the
// saved item as it is in the database.
export async function saveMenuItem(stallId, item) {
  const row = toItemRow(item)
  let id = item.id
  if (!id) {
    id = check(await supabase.from('menu_items').insert({ stall_id: stallId, ...row }).select('id').single()).id
  } else if (Object.keys(row).length > 0) {
    checkSaved(await supabase.from('menu_items').update(row).eq('id', id).select('id'))
  }

  if (item.allergenIds) await setItemAllergens(id, item.allergenIds)

  return toItem(check(await supabase.from('menu_items').select(ITEM_FIELDS).eq('id', id).single()))
}

// Adds the missing tags first and only then removes the unwanted ones, so a
// failed save never leaves a dish with fewer allergens than it really has.
async function setItemAllergens(itemId, allergenIds) {
  const current = check(
    await supabase.from('menu_item_allergens').select('allergen_id').eq('menu_item_id', itemId)
  ).map((row) => row.allergen_id)
  const toAdd = allergenIds.filter((id) => !current.includes(id))
  const toRemove = current.filter((id) => !allergenIds.includes(id))

  if (toAdd.length > 0) {
    check(
      await supabase
        .from('menu_item_allergens')
        .insert(toAdd.map((allergen_id) => ({ menu_item_id: itemId, allergen_id })))
    )
  }
  if (toRemove.length > 0) {
    check(
      await supabase.from('menu_item_allergens').delete().eq('menu_item_id', itemId).in('allergen_id', toRemove)
    )
  }
}

// Applies { [itemId]: { stock, isAvailable, ... } } in one round of requests.
export async function updateMenuItems(changesById) {
  await Promise.all(
    Object.entries(changesById).map(async ([id, changes]) =>
      checkSaved(await supabase.from('menu_items').update(toItemRow(changes)).eq('id', id).select('id'))
    )
  )
}

// Hides the item from customers without deleting it, so past orders keep it.
export async function archiveMenuItem(id) {
  checkSaved(await supabase.from('menu_items').update({ archived_at: new Date().toISOString() }).eq('id', id).select('id'))
}

// --- Business hours and closures ---

// One entry per weekday, Monday first. A day with no row is closed.
async function listBusinessHours(stallId) {
  const rows = check(await supabase.from('operating_schedules').select('*').eq('stall_id', stallId))
  return weekdays.map((day) => {
    const row = rows.find((entry) => entry.day_of_week === day)
    return {
      day,
      isOpen: Boolean(row),
      opensAt: (row?.open_time ?? '08:00').slice(0, 5),
      closesAt: (row?.close_time ?? '17:00').slice(0, 5),
    }
  })
}

// Closures are stored as timestamps but edited as local "YYYY-MM-DD" dates.
const localDate = (timestamp) => new Date(timestamp).toLocaleDateString('en-CA')

async function listClosures(stallId) {
  const rows = check(await supabase.from('scheduled_closures').select('*').eq('stall_id', stallId).order('starts_at'))
  return rows.map((row) => ({
    id: row.id,
    name: row.reason ?? '',
    startDate: localDate(row.starts_at),
    endDate: localDate(row.ends_at),
  }))
}

// Writes the whole week and closure list, then returns them as saved.
// Closures whose id isn't a database id yet (they start with "new-") are inserted.
export async function saveSchedule(stallId, { businessHours, closures }) {
  const openDays = businessHours.filter((entry) => entry.isOpen)
  const closedDays = businessHours.filter((entry) => !entry.isOpen).map((entry) => entry.day)

  if (openDays.length) {
    check(
      await supabase.from('operating_schedules').upsert(
        openDays.map((entry) => ({
          stall_id: stallId,
          day_of_week: entry.day,
          open_time: entry.opensAt,
          close_time: entry.closesAt,
        })),
        { onConflict: 'stall_id,day_of_week' }
      )
    )
  }
  if (closedDays.length) {
    check(await supabase.from('operating_schedules').delete().eq('stall_id', stallId).in('day_of_week', closedDays))
  }

  const existing = await listClosures(stallId)
  const keptIds = new Set(closures.map((closure) => closure.id))
  const removedIds = existing.filter((closure) => !keptIds.has(closure.id)).map((closure) => closure.id)
  if (removedIds.length) check(await supabase.from('scheduled_closures').delete().in('id', removedIds))

  const toRow = (closure) => ({
    stall_id: stallId,
    reason: closure.name,
    starts_at: new Date(`${closure.startDate}T00:00:00`).toISOString(),
    ends_at: new Date(`${closure.endDate}T23:59:59`).toISOString(),
  })
  const fresh = closures.filter((closure) => String(closure.id).startsWith('new-'))
  const updated = closures.filter((closure) => !String(closure.id).startsWith('new-'))
  if (fresh.length) check(await supabase.from('scheduled_closures').insert(fresh.map(toRow)))
  if (updated.length) {
    check(await supabase.from('scheduled_closures').upsert(updated.map((closure) => ({ id: closure.id, ...toRow(closure) }))))
  }

  const [hours, savedClosures] = await Promise.all([listBusinessHours(stallId), listClosures(stallId)])
  return { businessHours: hours, closures: savedClosures }
}
