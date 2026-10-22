import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import OtpInput from '../components/OtpInput.jsx'
import TextField from '../components/TextField.jsx'
import { useSession } from '../hooks/useSession.js'
import {
  OTP_LENGTH,
  RESEND_COOLDOWN,
  sendPasswordResetOtp,
  updatePassword,
  verifyPasswordResetOtp,
} from '../services/authService.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD = 8
const REQUIRED = 'This field is required'

// One page for the whole reset, because verifying the code signs the user in,
// and a GuestOnly route would then send them to /home before step 3.
export default function ForgotPassword() {
  const session = useSession()
  const [step, setStep] = useState('email') // email → code → password → done
  const [email, setEmail] = useState(useLocation().state?.email ?? '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  // Already logged in and not mid-reset.
  if (session && step === 'email') return <Navigate to="/home" replace />

  function clearMessages() {
    setError('')
    setNotice('')
  }

  async function handleSendCode(event) {
    event.preventDefault()
    clearMessages()

    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail) return setFieldErrors({ email: REQUIRED })
    if (!EMAIL.test(cleanEmail)) return setFieldErrors({ email: 'Enter a valid email address' })

    setLoading(true)
    try {
      await sendPasswordResetOtp(cleanEmail)
      setEmail(cleanEmail)
      setCooldown(RESEND_COOLDOWN)
      setStep('code')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function verify(token) {
    clearMessages()
    setLoading(true)
    try {
      await verifyPasswordResetOtp({ email, token })
      setStep('password')
    } catch (err) {
      setError(
        err.code === 'otp_expired'
          ? 'That code is wrong or has expired. Check it or send a new one.'
          : err.message,
      )
      setCode('')
    } finally {
      setLoading(false)
    }
  }

  function handleCodeChange(next) {
    setCode(next)
    if (next.length === OTP_LENGTH && !loading) verify(next)
  }

  async function handleResend() {
    clearMessages()
    try {
      await sendPasswordResetOtp(email)
      setNotice('We sent you a new code.')
      setCooldown(RESEND_COOLDOWN)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSetPassword(event) {
    event.preventDefault()
    clearMessages()

    const errors = {}
    if (!password) errors.password = REQUIRED
    else if (password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters`
    if (!confirm) errors.confirm = REQUIRED
    else if (confirm !== password) errors.confirm = "Passwords don't match"
    if (Object.keys(errors).length > 0) return setFieldErrors(errors)

    setLoading(true)
    try {
      await updatePassword(password)
      setStep('done')
    } catch (err) {
      if (err.code === 'same_password') {
        setFieldErrors({ password: 'Use a different password from your current one' })
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  const messages = (
    <>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-4 text-sm text-lto-primary-ink">
          {notice}
        </p>
      )}
    </>
  )

  if (step === 'done') {
    return (
      <AuthLayout title="Password changed!" subtitle="You can now use your new password to log in.">
        <Button to="/home" replace>
          Continue
        </Button>
      </AuthLayout>
    )
  }

  if (step === 'password') {
    return (
      <AuthLayout
        title={
          <>
            Set a new
            <br />
            password
          </>
        }
        subtitle={
          <>
            For <span className="font-semibold break-all">{email}</span>
          </>
        }
      >
        <form onSubmit={handleSetPassword} noValidate className="flex flex-col">
          <div className="flex flex-col gap-3">
            <TextField
              type="password"
              label="New password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setFieldErrors((errs) => ({ ...errs, password: undefined }))
              }}
              error={fieldErrors.password}
            />
            <TextField
              type="password"
              label="Confirm new password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value)
                setFieldErrors((errs) => ({ ...errs, confirm: undefined }))
              }}
              error={fieldErrors.confirm}
            />
          </div>

          {messages}

          <Button type="submit" disabled={loading} className="mt-8">
            {loading ? 'Saving…' : 'Change password'}
          </Button>
        </form>
      </AuthLayout>
    )
  }

  if (step === 'code') {
    return (
      <AuthLayout
        title={
          <>
            Check your
            <br />
            email
          </>
        }
        subtitle={
          <>
            If <span className="font-semibold break-all">{email}</span> has an account, we sent it
            a {OTP_LENGTH}-digit code.
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (code.length === OTP_LENGTH) verify(code)
          }}
          className="flex flex-col"
        >
          <OtpInput length={OTP_LENGTH} value={code} onChange={handleCodeChange} disabled={loading} />

          {messages}

          <Button type="submit" disabled={loading || code.length < OTP_LENGTH} className="mt-8">
            {loading ? 'Verifying…' : 'Verify'}
          </Button>
        </form>

        <p className="mt-auto pt-8 text-center text-xs text-lto-primary-ink sm:text-sm lg:mt-8 lg:pt-0">
          Didn&apos;t get the code?{' '}
          {cooldown > 0 ? (
            <span>Resend in {cooldown}s</span>
          ) : (
            <button type="button" onClick={handleResend} className="font-semibold text-lto-black hover:underline">
              Resend code
            </button>
          )}
          <br />
          <button
            type="button"
            onClick={() => {
              clearMessages()
              setCode('')
              setStep('email')
            }}
            className="mt-2 font-semibold text-lto-black hover:underline"
          >
            Use a different email
          </button>
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title={
        <>
          Forgot your
          <br />
          password?
        </>
      }
      subtitle="Enter your email and we'll send you a code to reset it."
    >
      <form onSubmit={handleSendCode} noValidate className="flex flex-col">
        <TextField
          type="email"
          label="Email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setFieldErrors({})
          }}
          error={fieldErrors.email}
        />

        {messages}

        <Button type="submit" disabled={loading} className="mt-8">
          {loading ? 'Sending…' : 'Send code'}
        </Button>
      </form>

      <p className="mt-auto pt-8 text-center text-xs text-lto-primary-ink sm:text-sm lg:mt-8 lg:pt-0">
        Remembered it?{' '}
        <Link to="/login" className="font-semibold text-lto-black hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
