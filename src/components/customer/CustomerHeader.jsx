import HomeHeader from './HomeHeader.jsx'

// Shared width and side padding, so the header and content line up.
export const container = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10'

// Primary-colored header panel shared by the customer pages. Renders HomeHeader and
// slots optional page-specific content (like the home carousel) beneath it.
export default function CustomerHeader({
  department,
  building,
  active = 'home',
  onPickLocation,
  onOpenNotifications,
  onNavigate,
  onLogout,
  children,
}) {
  return (
    <header className="rounded-b-3xl bg-lto-primary pt-[max(1rem,env(safe-area-inset-top))] shadow-md lg:rounded-b-[2.5rem]">
      <div className={`${container} pt-4 pb-5 lg:pt-5 lg:pb-8`}>
        <HomeHeader
          department={department}
          building={building}
          active={active}
          onPickLocation={onPickLocation}
          onOpenNotifications={onOpenNotifications}
          onNavigate={onNavigate}
          onLogout={onLogout}
        />
        {children}
      </div>
    </header>
  )
}
