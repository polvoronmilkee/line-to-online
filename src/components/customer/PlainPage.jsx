import { useNavigate } from 'react-router'
import { ChevronIcon } from './Icons.jsx'

// Full-screen customer page without the primary header, as in the client's
// cart, payment and waiting screens: a back arrow, a big title, content.
export default function PlainPage({ title, backTo, action, children }) {
  const navigate = useNavigate()
  return (
    <div className="min-h-dvh bg-lto-cream">
      <div className="mx-auto w-full max-w-2xl px-5 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex h-14 items-center justify-between">
          <button
            type="button"
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
            aria-label="Back"
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-lto-primary-ink hover:bg-lto-primary-soft"
          >
            <ChevronIcon direction="left" className="h-8 w-8" />
          </button>
          {action}
        </div>
        {title && <h1 className="mt-4 text-4xl leading-[1.05] text-lto-primary-ink uppercase sm:text-5xl">{title}</h1>}
      </div>
      {children}
    </div>
  )
}
