import { supabase } from '../utils/supabaseClient.js'

const BUCKET = 'stall-assets'
export const MAX_PHOTO_MB = 2

const ITEM_FIELDS =
  'id, name, description, ingredients, price, prep_time_minutes, image_url, is_available, allergen_free, category_id, category:categories(name), allergens:menu_item_allergens(allergen_id)'

// Returns a message for a photo that can't be uploaded, or '' if it's fine.
export function checkMenuPhoto(file) {
  if (!['image/jpeg', 'image/png'].includes(file.type)) return 'Choose a JPG or PNG photo.'
  if (file.size > MAX_PHOTO_MB * 1024 * 1024) return `The photo must be under ${MAX_PHOTO_MB} MB.`
  return ''
}

export async function getMyStall(userId) {
  const { data, error } = await supabase.from('stalls').select('id, name').eq('owner_id', userId).maybeSingle()
  if (error) throw error
  return data
}

export async function listCategories() {
  const { data, error } = await supabase.from('categories').select('id, name').order('name')
  if (error) throw error
  return data
}

// Removed items stay in the table for past orders, so leave them out here.
export async function listMenuItems(stallId) {
  const { data, error } = await supabase
    .from('menu_items')
    .select(ITEM_FIELDS)
    .eq('stall_id', stallId)
    .is('archived_at', null)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getMenuItem(id) {
  const { data, error } = await supabase
    .from('menu_items')
    .select(ITEM_FIELDS)
    .eq('id', id)
    .is('archived_at', null)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function listAllergens() {
  const { data, error } = await supabase.from('allergens').select('id, name').order('name')
  if (error) throw error
  return data
}

export async function createMenuItem(stallId, fields) {
  const { data, error } = await supabase
    .from('menu_items')
    .insert({ stall_id: stallId, ...fields })
    .select('id')
    .single()
  if (error) throw error
  return data.id
}

export async function updateMenuItem(id, fields) {
  const { error } = await supabase.from('menu_items').update(fields).eq('id', id)
  if (error) throw error
}

// Replaces the item's allergen tags with exactly these.
export async function setMenuItemAllergens(itemId, allergenIds) {
  const { error: clearError } = await supabase.from('menu_item_allergens').delete().eq('menu_item_id', itemId)
  if (clearError) throw clearError
  if (allergenIds.length === 0) return
  const { error } = await supabase
    .from('menu_item_allergens')
    .insert(allergenIds.map((allergen_id) => ({ menu_item_id: itemId, allergen_id })))
  if (error) throw error
}

// Unavailable items stay on the menu but customers can't order them.
export async function setMenuItemAvailability(id, isAvailable) {
  const { error } = await supabase.from('menu_items').update({ is_available: isAvailable }).eq('id', id)
  if (error) throw error
}

// Hides the item from customers without deleting it, so past orders keep it.
export async function removeMenuItem(id) {
  const { error } = await supabase
    .from('menu_items')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

// Files go in the vendor's own folder, which the storage rules require.
export async function uploadMenuPhoto(userId, file) {
  const ext = file.type === 'image/png' ? 'png' : 'jpg'
  const path = `${userId}/menu/${Date.now()}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type })
  if (error) throw error
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
