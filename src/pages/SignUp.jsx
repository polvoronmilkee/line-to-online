import { useState } from 'react'
import { Link } from 'react-router'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import TextField from '../components/TextField.jsx'

export default function SignUp() {
  const [form, setForm] = useState({
    fullName: '',
    studentId: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  function handleSubmit(event) {
    event.preventDefault()
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    // TODO: create the account with Supabase once the auth schema is ready.
  }

  return (
    <AuthLayout title="Join Us!" subtitle="Create your Line To Online account">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField label="Full Name" autoComplete="name" value={form.fullName} onChange={update('fullName')} required />
        <TextField label="Student ID" autoComplete="off" value={form.studentId} onChange={update('studentId')} required />
        <TextField label="School Email" type="email" autoComplete="email" value={form.email} onChange={update('email')} required />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={form.password}
          onChange={update('password')}
          required
        />
        <TextField
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={update('confirmPassword')}
          required
        />
        {error && (
          <p role="alert" className="text-xs text-red-600 sm:text-sm">
            {error}
          </p>
        )}

        <Button type="submit" className="mt-4">
          Sign Up
        </Button>
      </form>

      <p className="mt-auto pt-10 text-center text-xs text-lto-orange sm:text-sm lg:mt-10 lg:pt-0">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-lto-black hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
