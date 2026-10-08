import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import OrDivider from '../components/OrDivider.jsx'
import TextField from '../components/TextField.jsx'

export default function Login() {
  const [searchParams] = useSearchParams()
  const isVendor = searchParams.get('as') === 'vendor'
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    // TODO: sign in with Supabase once the auth schema is ready.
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
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField
          label={isVendor ? 'Vendor Email' : 'Student ID / School Email'}
          type={isVendor ? 'email' : 'text'}
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          required
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <div className="-mt-1 flex justify-end">
          {/* TODO: point to the password reset flow. */}
          <button type="button" className="text-xs font-medium text-lto-black hover:underline sm:text-sm">
            Forgot password?
          </button>
        </div>

        <Button type="submit" className="mt-4">
          Log In
        </Button>
      </form>

      <OrDivider />

      <Button to={isVendor ? '/login' : '/login?as=vendor'} variant="outline" replace>
        {isVendor ? 'Continue as Student' : 'Continue as Vendor'}
      </Button>

      <p className="mt-auto pt-10 text-center text-xs text-lto-orange sm:text-sm lg:mt-10 lg:pt-0">
        New to Line to Online?{' '}
        <Link to="/signup" className="font-semibold text-lto-black hover:underline">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  )
}
