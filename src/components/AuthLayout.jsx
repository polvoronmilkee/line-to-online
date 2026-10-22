import { useNavigate } from 'react-router'
import logo from '../assets/logos/lto-logo.png'
import bgDesktop from '../assets/background/get-started-bg-desktop.png'

// Mobile: a single cream column with the form.
// Desktop (lg+): brand panel on the left, form on the right.
export default function AuthLayout({ title, subtitle, children }) {
  const navigate = useNavigate()

  return (
    <div data-palette="orange" className="min-h-dvh bg-lto-cream lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-lto-primary-soft lg:flex lg:flex-col lg:items-center lg:justify-center">
        <img
          src={bgDesktop}
          alt=""
          className="absolute inset-0 h-full w-full object-cover mix-blend-multiply"
        />
        <div className="relative flex flex-col items-center text-center">
          <img src={logo} alt="" className="w-28 xl:w-32" />
          <p className="mt-6 font-display text-6xl leading-[0.9] tracking-wider text-lto-primary-ink xl:text-7xl">
            Line to
            <br />
            Online
          </p>
          <p className="mt-3 text-sm tracking-[0.2em] text-lto-primary-ink">Cafeteria ordering system</p>
        </div>
      </aside>

      <main className="flex min-h-dvh flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 lg:justify-center">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col lg:flex-none">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-lto-primary-ink hover:bg-lto-primary-soft"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>

          <header className="mt-8 lg:mt-6">
            <h1 className="text-4xl leading-[0.95] text-lto-primary-ink sm:text-5xl">{title}</h1>
            <p className="mt-1 text-xs text-lto-primary-ink sm:text-sm">{subtitle}</p>
          </header>

          <div className="mt-8 flex flex-1 flex-col">{children}</div>
        </div>
      </main>
    </div>
  )
}
