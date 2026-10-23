import { useLocation, useNavigate } from 'react-router'
import { ChevronIcon } from './customer/Icons.jsx'

// The app's chevron back button. Goes to `to` when given, otherwise back a
// page, or to `fallback` when the page was opened directly (a link or a
// refresh) and there's no page in the app to go back to.
export default function BackButton({ to, fallback = '/home', className = 'text-lto-primary-ink hover:bg-lto-primary-soft' }) {
  const navigate = useNavigate()
  const location = useLocation()

  function goBack() {
    if (to) navigate(to)
    else if (location.key === 'default') navigate(fallback)
    else navigate(-1)
  }

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label="Back"
      className={`-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${className}`}
    >
      <ChevronIcon direction="left" className="h-8 w-8" />
    </button>
  )
}
