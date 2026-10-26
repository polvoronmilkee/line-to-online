import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import AuthLayout from '../components/AuthLayout.jsx'
import { useSession } from '../hooks/useSession.js'
import Button from '../components/Button.jsx'
import OrDivider from '../components/OrDivider.jsx'
import TextField from '../components/TextField.jsx'
import RememberMeCheckbox from '../components/RememberMeCheckbox.jsx'
import { getRememberMe, setRememberMe, supabase } from '../utils/supabaseClient.js'
import { getProfile, resendSignUpOtp, signIn, signOut } from '../services/authService.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CPU_EMAIL = /^[^\s@]+@cpu\.edu\.ph$/i

export default function Login() {
  const navigate = useNavigate()
  const session = useSession()
  const [searchParams] = useSearchParams()
  const isVendor = searchParams.get('as') === 'vendor'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(getRememberMe)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Switching between the customer and vendor log in keeps this page open,
  // so clear the other side's messages (like the CPU email one, which only
  // applies to customers).
  const [shownFor, setShownFor] = useState(isVendor)
  if (shownFor !== isVendor) {
    setShownFor(isVendor)
    setFieldErrors({})
    setError('')
  }

  // Already logged in. Skipped mid-submit so the role check below can finish.
  if (session && !submitting) return <Navigate to="/home" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const cleanEmail = email.trim().toLowerCase()
    const errors = {}
    if (!cleanEmail) errors.email = 'This field is required'
    else if (!EMAIL.test(cleanEmail)) errors.email = 'Enter a valid email address'
    // Customers are CPU students and staff only.
    else if (!isVendor && !CPU_EMAIL.test(cleanEmail)) errors.email = 'Use your CPU email (@cpu.edu.ph)'
    if (!password) errors.password = 'This field is required'
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})

    setSubmitting(true)
    try {
      setRememberMe(remember)
      const user = await signIn({ email: cleanEmail, password })
      const profile = await getProfile(user.id).catch(() => null)

      if (isVendor && profile?.role !== 'vendor') {
        await signOut()
        setError('This is not a vendor account. Log in as a CPU Customer instead.')
        setSubmitting(false)
        return
      }

      // Vendor accounts can't be used as customers, even with a CPU email.
      // If the role can't be checked, don't let the login through.
      if (!isVendor && (!profile || profile.role === 'vendor')) {
        await signOut()
        setError(
          profile
            ? 'This is a vendor account. Log in as a Vendor instead.'
            : 'We couldn’t check your account. Check your connection and try again.',
        )
        setSubmitting(false)
        return
      }

      const { data: stallRow, error: stallError } = await supabase
        .from('stalls')
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle()

      if (isVendor && stallError) throw stallError
      if (isVendor) return navigate(stallRow ? '/home' : '/vendor/setup', { replace: true })
      navigate('/home', { replace: true })
    } catch (err) {
      if (err.code === 'email_not_confirmed') {
        // Signed up but never entered the code: send a fresh one.
        await resendSignUpOtp(cleanEmail).catch(() => {})
        navigate('/verify-email', { state: { email: cleanEmail } })
        return
      }
      setError(
        err.code === 'invalid_credentials' ? 'Incorrect email or password.' : err.message,
      )
      setSubmitting(false)
    }
  }

  function clearError(field) {
    setFieldErrors((errs) => ({ ...errs, [field]: undefined }))
  }

  return (
    <AuthLayout
      title="Hi! Welcome"
      subtitle={
        isVendor
          ? 'Log in to your Line To Online vendor account'
          : 'Log in to your Line To Online account'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label={isVendor ? 'Vendor Email' : 'CPU Email'}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            clearError('email')
          }}
          error={fieldErrors.email}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            clearError('password')
          }}
          error={fieldErrors.password}
        />
        <div className="-mt-1 flex items-center justify-between gap-4">
          <RememberMeCheckbox checked={remember} onChange={setRemember} />
          <Link
            to="/forgot-password"
            state={{ email: email.trim() }}
            className="text-xs font-medium text-lto-black hover:underline sm:text-sm"
          >
            Forgot password?
          </Link>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <Button type="submit" disabled={submitting} className="mt-4">
          {submitting ? 'Logging in…' : 'Log In'}
        </Button>
      </form>

      <OrDivider />

      <Button to={isVendor ? '/login' : '/login?as=vendor'} variant="outline" replace>
        {isVendor ? 'Continue as CPU Customer' : 'Continue as Vendor'}
      </Button>

      <p className="mt-auto pt-10 text-center text-xs text-lto-primary-ink sm:text-sm lg:mt-10 lg:pt-0">
        New to Line to Online?{' '}
        <Link to="/signup" className="font-semibold text-lto-black hover:underline">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  )
}
