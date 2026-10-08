import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import TextField from '../components/TextField.jsx'
import { setRememberMe } from '../utils/supabaseClient.js'
import { EmailExistsError, setPendingAvatar, signUpStudent } from '../services/authService.js'

const MAX_PHOTO_MB = 2
const CPU_EMAIL = /^[^\s@]+@cpu\.edu\.ph$/i
const PH_MOBILE = /^(\+63|0)9\d{9}$/
const MIN_PASSWORD = 8
const REQUIRED = 'This field is required'

function validate(form) {
  const errors = {}
  if (!form.fullName.trim()) errors.fullName = REQUIRED
  if (!form.email.trim()) errors.email = REQUIRED
  else if (!CPU_EMAIL.test(form.email.trim())) errors.email = 'Use your CPU email (@cpu.edu.ph)'
  if (!form.phone.trim()) errors.phone = REQUIRED
  else if (!PH_MOBILE.test(form.phone.replace(/[\s-]/g, '')))
    errors.phone = 'Enter a valid mobile number, e.g. 09171234567'
  if (!form.password) errors.password = REQUIRED
  else if (form.password.length < MIN_PASSWORD)
    errors.password = `Use at least ${MIN_PASSWORD} characters`
  return errors
}

export default function SignUp() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [remember, setRemember] = useState(true)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => () => photoPreview && URL.revokeObjectURL(photoPreview), [photoPreview])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((f) => ({ ...f, [name]: value }))
    setFieldErrors((errs) => ({ ...errs, [name]: undefined }))
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
      setError(`Photo must be under ${MAX_PHOTO_MB} MB.`)
      return
    }
    setError('')
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const errors = validate(form)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    const email = form.email.trim().toLowerCase()
    setLoading(true)
    try {
      await signUpStudent({
        fullName: form.fullName.trim(),
        email,
        phone: form.phone.replace(/[\s-]/g, ''),
        password: form.password,
      })
      setRememberMe(remember)
      setPendingAvatar(photoFile)
      navigate('/verify-email', { state: { email } })
    } catch (err) {
      if (err instanceof EmailExistsError) {
        setFieldErrors({ email: err.message })
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title={
        <>
          Set up your
          <br />
          profile
        </>
      }
      subtitle="Tell us about yourself!"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <label className="flex cursor-pointer items-center gap-4 self-start">
          <span className="relative h-20 w-20 shrink-0 rounded-full bg-[#d9dde8]">
            <span className="absolute inset-0 overflow-hidden rounded-full">
              {photoPreview ? (
                <img src={photoPreview} alt="" className="h-full w-full object-cover" />
              ) : (
                <svg className="h-full w-full" viewBox="0 0 84 84" aria-hidden="true">
                  <circle cx="42" cy="32" r="14" fill="#a3a8b8" />
                  <path d="M14 84c0-18 12-28 28-28s28 10 28 28Z" fill="#a3a8b8" />
                </svg>
              )}
            </span>
            <span
              className="absolute right-0 bottom-0 flex h-5 w-5 items-center justify-center rounded-full bg-lto-black text-sm leading-none text-white"
              aria-hidden="true"
            >
              +
            </span>
          </span>
          <span>
            <span className="block text-base font-bold text-lto-orange sm:text-lg">
              {photoPreview ? 'Change profile photo' : 'Add a profile photo'}
            </span>
            <span className="block text-xs text-lto-orange">*you can always change it later</span>
          </span>
          <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
        </label>

        <p className="mt-6 mb-2 text-sm text-lto-orange">Information</p>
        <div className="flex flex-col gap-3">
          <TextField
            name="fullName"
            label="Full name"
            autoComplete="name"
            value={form.fullName}
            onChange={handleChange}
            error={fieldErrors.fullName}
          />
          <TextField
            name="email"
            type="email"
            label="School email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            error={fieldErrors.email}
          />
          <TextField
            name="phone"
            type="tel"
            label="Phone number"
            autoComplete="tel"
            inputMode="tel"
            value={form.phone}
            onChange={handleChange}
            error={fieldErrors.phone}
          />
        </div>

        <p className="mt-6 mb-2 text-sm text-lto-orange">Set up your password</p>
        <TextField
          name="password"
          type="password"
          label="Create password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
        />

        <label className="mt-2 flex cursor-pointer items-center gap-1.5 self-start text-xs text-lto-orange">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 cursor-pointer appearance-none rounded-full border-[1.5px] border-lto-orange checked:bg-lto-orange checked:shadow-[inset_0_0_0_3px_var(--color-lto-cream)]"
          />
          Remember me?
        </label>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <Button type="submit" disabled={loading} className="mt-6">
          {loading ? 'Signing up…' : 'Sign up'}
        </Button>
      </form>

      <p className="mt-auto pt-8 text-center text-xs text-lto-orange sm:text-sm lg:mt-8 lg:pt-0">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-lto-black hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
