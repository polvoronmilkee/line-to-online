import { supabase } from '../utils/supabaseClient.js'
import { stopPushAlerts } from './notificationService.js'

// Must match "Email OTP Length" in Supabase (Authentication → Providers → Email).
export const OTP_LENGTH = 8
// Supabase allows one email per address every 60 seconds by default.
export const RESEND_COOLDOWN = 60

export class EmailExistsError extends Error {
  constructor() {
    super('This email is already registered')
    this.name = 'EmailExistsError'
  }
}

// Step 1: create the account. Supabase emails a one-time code to verify it.
// The profiles row is created by a database trigger from this metadata.
export async function signUpStudent({ fullName, email, phone, password }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, phone_number: phone } },
  })

  if (error) {
    if (error.code === 'user_already_exists') throw new EmailExistsError()
    throw error
  }
  // With email confirmation on, an existing email comes back with no identities.
  if (data.user?.identities?.length === 0) throw new EmailExistsError()
}

// Step 2: confirm the email with the emailed code. This also signs the user in.
export async function verifyEmailOtp({ email, token }) {
  const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email' })
  if (error) throw error
  return data.user
}

export async function resendSignUpOtp(email) {
  const { error } = await supabase.auth.resend({ type: 'signup', email })
  if (error) throw error
}

// Password reset, step 1: email a one-time code. Supabase doesn't say whether
// the email has an account, so this succeeds either way.
export async function sendPasswordResetOtp(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email)
  if (error) throw error
}

// Step 2: check the code. This signs the user in so step 3 can change the password.
export async function verifyPasswordResetOtp({ email, token }) {
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'recovery' })
  if (error) throw error
}

// Step 3: set the new password on the signed-in user.
export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.user
}

// Logs out on the server, not just on this device:
// - Supabase revokes the user's sessions and refresh tokens on its server
//   (scope 'global', so every device), through a POST with the token in a
//   header. A copied token can't be refreshed after this, and there's no
//   cookie or GET link another site could use to force a log out.
// - Push alerts for this device and live updates stop.
// - This device's stored session and the account's data (cart, pending
//   photo, rating pop-up flags) are removed, so the next person on a shared
//   device finds nothing. Theme and "remember me" are device settings, so
//   they stay.
// Supabase clears the session here even when the server call fails (e.g.
// offline), so the user is always logged out on this device.
export async function signOut() {
  const userId = (await supabase.auth.getSession()).data.session?.user.id
  await stopPushAlerts()
  await supabase.removeAllChannels()
  const { error } = await supabase.auth.signOut({ scope: 'global' })
  if (error) {
    // The server didn't get the log out, so that session stays usable until
    // its access token expires. This device is still signed out.
    console.warn('Server sign-out failed; signed out on this device only.', error)
  }
  clearAccountData(userId)
}

function clearAccountData(userId) {
  try {
    if (userId) localStorage.removeItem(`lto-cart-${userId}`)
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith('lto-rating-dismissed-') || key === PENDING_AVATAR_KEY) sessionStorage.removeItem(key)
    }
  } catch {
    // Storage is blocked; there's nothing stored to clear.
  }
}

export async function getTheme(userId) {
  const { data, error } = await supabase.from('profiles').select('theme').eq('id', userId).single()
  if (error) throw error
  return data.theme
}

export async function saveTheme(userId, theme) {
  const { data, error } = await supabase.from('profiles').update({ theme }).eq('id', userId).select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('Your theme wasn’t saved.')
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('role, full_name, avatar_url')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data
}

// The chosen photo waits here between the sign-up and verify pages, because
// the upload needs the session that only exists after verification. It's
// also kept in this tab's session storage, keyed by email, so a refresh on
// the verify page, or verifying later from the login page, doesn't lose it.
// The cropped photo is small (512×512 JPEG), so it fits easily.
const PENDING_AVATAR_KEY = 'lto-pending-avatar'
let pendingAvatar = null // { email, file }

export function setPendingAvatar(file, email) {
  pendingAvatar = file ? { email, file } : null
  try {
    sessionStorage.removeItem(PENDING_AVATAR_KEY)
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        sessionStorage.setItem(PENDING_AVATAR_KEY, JSON.stringify({ email, name: file.name, dataUrl: reader.result }))
      } catch {
        // Storage full or blocked; the in-memory copy still works this visit.
      }
    }
    reader.readAsDataURL(file)
  } catch {
    // Storage blocked; the in-memory copy still works this visit.
  }
}

// The photo picked for this email at sign-up, if any. Clears it.
export function takePendingAvatar(email) {
  let file = pendingAvatar?.email === email ? pendingAvatar.file : null
  if (!file) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(PENDING_AVATAR_KEY) ?? 'null')
      if (saved?.email === email) file = dataUrlToFile(saved.dataUrl, saved.name)
    } catch {
      // Nothing usable saved.
    }
  }
  pendingAvatar = null
  try {
    sessionStorage.removeItem(PENDING_AVATAR_KEY)
  } catch {
    // Storage blocked; nothing to clear.
  }
  return file
}

function dataUrlToFile(dataUrl, name) {
  const [header, base64] = dataUrl.split(',')
  const type = header.match(/data:([^;]+)/)?.[1] ?? 'image/jpeg'
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
  return new File([bytes], name, { type })
}

// Needs a session, so it runs after the email is verified. Each upload gets
// its own file name, so a changed photo shows right away instead of the
// browser's cached copy of the old one. Returns the new photo's URL.
export async function uploadAvatar(userId, file) {
  const ext = file.name.split('.').pop()
  const path = `${userId}/avatar-${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, file, { contentType: file.type })
  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('avatars').getPublicUrl(path)

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: data.publicUrl })
    .eq('id', userId)
  if (updateError) throw updateError
  return data.publicUrl
}
