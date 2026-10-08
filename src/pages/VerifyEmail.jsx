import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import OtpInput from '../components/OtpInput.jsx'
import {
  resendSignUpOtp,
  takePendingAvatar,
  uploadAvatar,
  verifyEmailOtp,
} from '../services/authService.js'

// Must match "Email OTP Length" in Supabase (Authentication → Providers → Email).
const OTP_LENGTH = 8
// Supabase allows one email per address every 60 seconds by default.
const RESEND_COOLDOWN = 60

export default function VerifyEmail() {
  const email = useLocation().state?.email
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [verified, setVerified] = useState(false)
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  if (!email) return <Navigate to="/signup" replace />

  async function verify(token) {
    setError('')
    setNotice('')
    setVerifying(true)
    try {
      const user = await verifyEmailOtp({ email, token })
      const photo = takePendingAvatar()
      if (photo) {
        // The account is already verified, so a failed upload shouldn't block it.
        await uploadAvatar(user.id, photo).catch(() =>
          setNotice('Your photo could not be uploaded. You can add it later in your profile.'),
        )
      }
      setVerified(true)
    } catch (err) {
      setError(
        err.code === 'otp_expired'
          ? 'That code is wrong or has expired. Check it or send a new one.'
          : err.message,
      )
      setCode('')
    } finally {
      setVerifying(false)
    }
  }

  function handleCodeChange(next) {
    setCode(next)
    if (next.length === OTP_LENGTH && !verifying) verify(next)
  }

  async function handleResend() {
    setError('')
    setNotice('')
    try {
      await resendSignUpOtp(email)
      setNotice('We sent you a new code.')
      setCooldown(RESEND_COOLDOWN)
    } catch (err) {
      setError(err.message)
    }
  }

  if (verified) {
    return (
      <AuthLayout title="You're all set!" subtitle="Your email is verified and your account is ready.">
        {notice && <p className="mb-4 text-sm text-lto-orange">{notice}</p>}
        {/* TODO: go to the student home page once it exists. */}
        <Button to="/" replace>
          Continue
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title={
        <>
          Verify your
          <br />
          email
        </>
      }
      subtitle={
        <>
          Enter the {OTP_LENGTH}-digit code we sent to{' '}
          <span className="font-semibold break-all">{email}</span>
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
        <OtpInput length={OTP_LENGTH} value={code} onChange={handleCodeChange} disabled={verifying} />

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-4 text-sm text-lto-orange">
            {notice}
          </p>
        )}

        <Button type="submit" disabled={verifying || code.length < OTP_LENGTH} className="mt-8">
          {verifying ? 'Verifying…' : 'Verify'}
        </Button>
      </form>

      <p className="mt-auto pt-8 text-center text-xs text-lto-orange sm:text-sm lg:mt-8 lg:pt-0">
        Didn&apos;t get the code?{' '}
        {cooldown > 0 ? (
          <span>Resend in {cooldown}s</span>
        ) : (
          <button type="button" onClick={handleResend} className="font-semibold text-lto-black hover:underline">
            Resend code
          </button>
        )}
      </p>
    </AuthLayout>
  )
}
