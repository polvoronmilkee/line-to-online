import Button from '../components/Button.jsx'
import logo from '../assets/logos/lto-logo.png'
import bgPhone from '../assets/background/get-started-bg-phone.png'
import bgDesktop from '../assets/background/get-started-bg-desktop.png'

export default function GetStarted() {
  return (
    <div data-palette="orange" className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-lto-cream">
      {/* The illustrations are on white; multiply blends that white into the cream. */}
      <picture>
        <source media="(min-width: 768px)" srcSet={bgDesktop} />
        <img
          src={bgPhone}
          alt=""
          className="absolute inset-0 -z-10 h-full w-full object-cover mix-blend-multiply"
        />
      </picture>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] md:justify-center">
        <div className="flex flex-1 flex-col items-center justify-center text-center md:flex-none">
          <img src={logo} alt="" className="w-20 sm:w-24 md:w-28" />
          <h1 className="mt-6 text-6xl leading-[0.9] text-lto-primary-ink sm:text-7xl">
            Line to
            <br />
            Online
          </h1>
          <p className="mt-3 text-[0.7rem] tracking-[0.2em] text-lto-primary-ink sm:text-sm">
            Cafeteria ordering system
          </p>
        </div>

        <div className="flex w-full max-w-sm flex-col gap-4 md:mt-14">
          <Button to="/signup">Get Started</Button>
          <Button to="/login" variant="outline" className="bg-lto-cream/70">
            Log In
          </Button>
        </div>
      </main>
    </div>
  )
}
