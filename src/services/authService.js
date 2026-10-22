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

// Supabase removes the session from this device even when the sign-out
// request fails (e.g. offline), so the user is logged out either way.
export async function signOut() {
  await stopPushAlerts()
  await supabase.auth.signOut()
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
// the upload needs the session that only exists after verification.
let pendingAvatar = null
export const setPendingAvatar = (file) => {
  pendingAvatar = file
}
export const takePendingAvatar = () => {
  const file = pendingAvatar
  pendingAvatar = null
  return file
}

// Needs a session, so it runs after the email is verified.
export async function uploadAvatar(userId, file) {
  const ext = file.name.split('.').pop()
  const path = `${userId}/avatar.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, file, { upsert: true })
  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('avatars').getPublicUrl(path)

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: data.publicUrl })
    .eq('id', userId)
  if (updateError) throw updateError
}
