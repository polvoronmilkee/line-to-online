import { supabase } from '../utils/supabaseClient.js'

// Favorites are a plain (user_id, target) pair per table — the primary key
// is that pair, so both tables are safe to write twice without duplicates.
// RLS only lets a user touch their own rows.

// Display fields come from the stall_cards view (open-now, prep time,
// category and rating are computed there); favorite_stalls only links ids.
const STALL_FIELDS =
  'id, name, description, logo_url, banner_url, layout_theme, is_open_now, avg_prep_minutes, top_category, rating_avg, rating_count'

const ITEM_FIELDS = 'user_id, menu_item_id, created_at, menu_item:menu_items(id, stall_id, name, description, price, image_url, prep_time_minutes, stock_qty, low_stock_threshold, is_available, allergen_free, stall:stalls(name), allergens:menu_item_allergens(allergen:allergens(name)))'

function check({ data, error }) {
  if (error) throw error
  return data
}

// --- Stalls ---

export async function listFavoriteStalls(userId) {
  const favorites = check(
    await supabase
      .from('favorite_stalls')
      .select('user_id, stall_id, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100),
  )
  const ids = favorites.map((favorite) => favorite.stall_id)
  if (ids.length === 0) return []

  const stalls = check(await supabase.from('stall_cards').select(STALL_FIELDS).in('id', ids))
  const byId = new Map(stalls.map((stall) => [stall.id, stall]))

  // A stall deleted after it was favorited is skipped.
  return favorites.filter((favorite) => byId.has(favorite.stall_id)).map((favorite) => toFavoriteStall(favorite, byId.get(favorite.stall_id)))
}

export async function isStallFavorited(userId, stallId) {
  const row = check(
    await supabase.from('favorite_stalls').select('stall_id').eq('user_id', userId).eq('stall_id', stallId).maybeSingle(),
  )
  return row !== null
}

export async function addFavoriteStall(userId, stallId) {
  check(await supabase.from('favorite_stalls').upsert({ user_id: userId, stall_id: stallId }, { onConflict: 'user_id,stall_id', ignoreDuplicates: true }))
  return true
}

export async function removeFavoriteStall(userId, stallId) {
  check(await supabase.from('favorite_stalls').delete().eq('user_id', userId).eq('stall_id', stallId))
  return false
}

// One call for the star button: flips the row and answers with the new state.
export async function toggleFavoriteStall(userId, stallId) {
  return (await isStallFavorited(userId, stallId)) ? removeFavoriteStall(userId, stallId) : addFavoriteStall(userId, stallId)
}

// --- Menu items ---

// Just the ids, for star buttons that only need to know what is saved.
export async function listFavoriteMenuItemIds(userId) {
  const rows = check(
    await supabase.from('favorite_menu_items').select('menu_item_id').eq('user_id', userId).limit(100),
  )
  return rows.map((row) => row.menu_item_id)
}

export async function listFavoriteMenuItems(userId) {
  const rows = check(
    await supabase.from('favorite_menu_items').select(ITEM_FIELDS).eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
  )
  return rows.map(toFavoriteMenuItem)
}

export async function isMenuItemFavorited(userId, menuItemId) {
  const row = check(
    await supabase.from('favorite_menu_items').select('menu_item_id').eq('user_id', userId).eq('menu_item_id', menuItemId).maybeSingle(),
  )
  return row !== null
}

export async function addFavoriteMenuItem(userId, menuItemId) {
  check(await supabase.from('favorite_menu_items').upsert({ user_id: userId, menu_item_id: menuItemId }, { onConflict: 'user_id,menu_item_id', ignoreDuplicates: true }))
  return true
}

export async function removeFavoriteMenuItem(userId, menuItemId) {
  check(await supabase.from('favorite_menu_items').delete().eq('user_id', userId).eq('menu_item_id', menuItemId))
  return false
}

export async function toggleFavoriteMenuItem(userId, menuItemId) {
  return (await isMenuItemFavorited(userId, menuItemId)) ? removeFavoriteMenuItem(userId, menuItemId) : addFavoriteMenuItem(userId, menuItemId)
}

// --- Mappers (row -> view model) ---

function toFavoriteStall(row, stall) {
  return {
    userId: row.user_id,
    stallId: row.stall_id,
    favoritedAt: new Date(row.created_at),
    stall: {
      id: stall.id,
      name: stall.name,
      description: stall.description,
      logoUrl: stall.logo_url,
      bannerUrl: stall.banner_url,
      color: stall.layout_theme,
      isOpen: stall.is_open_now,
      prepMinutes: stall.avg_prep_minutes,
      category: stall.top_category,
      rating: stall.rating_avg === null ? null : Number(stall.rating_avg),
      ratingCount: stall.rating_count,
    },
  }
}

function toFavoriteMenuItem(row) {
  const item = row.menu_item
  return {
    userId: row.user_id,
    menuItemId: row.menu_item_id,
    favoritedAt: new Date(row.created_at),
    item: item && {
      id: item.id,
      stallId: item.stall_id,
      stallName: item.stall?.name ?? null,
      name: item.name,
      description: item.description,
      price: Number(item.price),
      imageUrl: item.image_url,
      prepMinutes: item.prep_time_minutes,
      stock: item.stock_qty,
      lowStockThreshold: item.low_stock_threshold,
      isAvailable: item.is_available,
      allergenFree: item.allergen_free,
      allergens: (item.allergens ?? []).map((entry) => entry.allergen.name).sort(),
    },
  }
}
