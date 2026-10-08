import { supabase } from '../utils/supabaseClient.js'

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

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.user
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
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
