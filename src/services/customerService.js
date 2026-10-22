import { supabase } from '../utils/supabaseClient.js'

// Stall cards come from the stall_cards view: stall info plus open-right-now,
// average prep time, main category and rating in one query.
const STALL_FIELDS =
  'id, name, description, logo_url, banner_url, layout_theme, is_open_now, avg_prep_minutes, top_category, rating_avg, rating_count'

const ITEM_FIELDS =
  'id, stall_id, name, description, ingredients, price, image_url, prep_time_minutes, stock_qty, low_stock_threshold, is_available, allergen_free, category_id, category:categories(name), allergens:menu_item_allergens(allergen:allergens(name))'

const toStall = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  logoUrl: row.logo_url,
  bannerUrl: row.banner_url,
  color: row.layout_theme,
  isOpen: row.is_open_now,
  prepMinutes: row.avg_prep_minutes,
  category: row.top_category,
  rating: row.rating_avg === null ? null : Number(row.rating_avg),
  ratingCount: row.rating_count,
})

const toItem = (row) => ({
  id: row.id,
  stallId: row.stall_id,
  stallName: row.stall?.name,
  name: row.name,
  description: row.description,
  ingredients: row.ingredients,
  price: Number(row.price),
  imageUrl: row.image_url,
  prepMinutes: row.prep_time_minutes,
  stock: row.stock_qty,
  lowStockThreshold: row.low_stock_threshold,
  isAvailable: row.is_available,
  allergenFree: row.allergen_free,
  categoryId: row.category_id,
  category: row.category?.name ?? null,
  allergens: (row.allergens ?? []).map((entry) => entry.allergen.name).sort(),
})

// What a customer can do with an item right now.
export function stockStatus(item) {
  if (!item.isAvailable) return 'unavailable'
  if (item.stock <= 0) return 'sold-out'
  if (item.stock <= item.lowStockThreshold) return 'low'
  return 'in-stock'
}

export const canOrder = (item) => ['low', 'in-stock'].includes(stockStatus(item))

export async function listStalls() {
  const { data, error } = await supabase.from('stall_cards').select(STALL_FIELDS).order('name')
  if (error) throw error
  return data.map(toStall)
}

export async function getStall(id) {
  const { data, error } = await supabase.from('stall_cards').select(STALL_FIELDS).eq('id', id).maybeSingle()
  if (error) throw error
  return data && toStall(data)
}

export async function listCategories() {
  const { data, error } = await supabase.from('categories').select('id, name').order('name')
  if (error) throw error
  return data
}

// Removed items stay in the table for past orders, so they're always left out.
function menuQuery(fields = ITEM_FIELDS) {
  return supabase.from('menu_items').select(fields).is('archived_at', null).order('name')
}

export async function listStallMenu(stallId) {
  const { data, error } = await menuQuery().eq('stall_id', stallId)
  if (error) throw error
  return data.map(toItem)
}

// Dishes from every stall, for category browsing and search.
export async function listMenuByCategory(categoryId) {
  const { data, error } = await menuQuery(`${ITEM_FIELDS}, stall:stalls(name)`).eq('category_id', categoryId)
  if (error) throw error
  return data.map(toItem)
}

export async function searchMenu(text) {
  // Escape the characters ilike treats as wildcards.
  const pattern = `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`
  const { data, error } = await menuQuery(`${ITEM_FIELDS}, stall:stalls(name)`).ilike('name', pattern).limit(50)
  if (error) throw error
  return data.map(toItem)
}

export async function getMenuItem(id) {
  const { data, error } = await menuQuery().eq('id', id).maybeSingle()
  if (error) throw error
  return data && toItem(data)
}

// Calls onChange whenever a menu item in the stall is added or changed
// (stock, price, availability), so pages can reload without a refresh.
// Returns a function that stops listening.
export function watchStallMenu(stallId, onChange) {
  const channel = supabase
    .channel(`menu-${stallId}-${Math.random().toString(36).slice(2)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items', filter: `stall_id=eq.${stallId}` }, onChange)
    .subscribe()
  return () => supabase.removeChannel(channel)
}

export async function listAllergens() {
  const { data, error } = await supabase.from('allergens').select('id, name').order('name')
  if (error) throw error
  return data
}

// The customer's allergens as { id, name } rows.
export async function getMyAllergens(userId) {
  const { data, error } = await supabase
    .from('user_allergies')
    .select('allergen:allergens(id, name)')
    .eq('user_id', userId)
  if (error) throw error
  return data.map((row) => row.allergen).sort((a, b) => a.name.localeCompare(b.name))
}

// Makes the saved list match allergenIds. New ones are added before old ones
// are removed, so a failed save never leaves the customer with an empty list.
export async function saveMyAllergens(userId, allergenIds) {
  if (allergenIds.length > 0) {
    const { error } = await supabase
      .from('user_allergies')
      .upsert(
        allergenIds.map((allergen_id) => ({ user_id: userId, allergen_id })),
        { onConflict: 'user_id,allergen_id', ignoreDuplicates: true },
      )
    if (error) throw error
  }

  let removal = supabase.from('user_allergies').delete().eq('user_id', userId)
  if (allergenIds.length > 0) removal = removal.not('allergen_id', 'in', `(${allergenIds.join(',')})`)
  const { error } = await removal
  if (error) throw error
}