import { Moon, Settings, Sun } from 'lucide-react'
import { useState } from 'react'
import BottomNav from '../components/customer/BottomNav.jsx'
import PlainPage from '../components/customer/PlainPage.jsx'
import { useCustomerNav } from '../components/customer/useCustomerNav.js'
import { useSession } from '../hooks/useSession.js'
import { saveTheme } from '../services/authService.js'
import { rememberTheme, savedTheme } from '../utils/theme.js'

const OPTIONS = [
  { id: 'light', label: 'Light Mode', Icon: Sun },
  { id: 'dark', label: 'Dark Mode', Icon: Moon },
  { id: 'system', label: 'System Default', Icon: Settings, hint: 'Automatically adjusts the theme based on your device' },
]

// "Theme Customization", as in the client's screen: light, dark or the
// device's setting, applied on save.
export default function ThemeSettings() {
  const goToTab = useCustomerNav()
  const userId = useSession()?.user.id
  const [choice, setChoice] = useState(savedTheme)
  const [status, setStatus] = useState('idle') // idle | saving | saved | error

  async function save() {
    setStatus('saving')
    rememberTheme(choice)
    try {
      await saveTheme(userId, choice)
      setStatus('saved')
    } catch {
      // Still applied on this device.
      setStatus('error')
    }
  }

  return (
    <PlainPage title="Theme Customization">
      <div className="mx-auto w-full max-w-2xl px-5 pb-40">
        <div role="radiogroup" aria-label="Theme" className="mt-8 space-y-4">
          {OPTIONS.map(({ id, label, Icon, hint }) => {
            const selected = choice === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setChoice(id)
                  setStatus('idle')
                }}
                className={`flex w-full items-center gap-4 rounded-2xl bg-lto-surface px-6 py-4 text-left text-lto-orange ${
                  selected ? 'border-[3px] border-lto-orange' : 'border-[1.5px] border-lto-orange/70'
                }`}
              >
                <Icon className="h-7 w-7 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-medium">{label}</span>
                  {hint && <span className="block text-xs text-lto-orange/80">{hint}</span>}
                </span>
                {selected && <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-lto-orange" aria-hidden="true" />}
              </button>
            )
          })}
        </div>

        <div className="mt-12 flex items-center justify-end gap-4">
          <p role="status" className="text-sm text-neutral-600">
            {status === 'saved' && 'Saved'}
            {status === 'error' && 'Saved on this device only. Check your connection.'}
          </p>
          <button
            type="button"
            onClick={save}
            disabled={status === 'saving'}
            className="rounded-full bg-lto-orange px-14 py-2.5 text-lg font-bold text-white shadow-md disabled:opacity-60"
          >
            {status === 'saving' ? 'Saving…' : 'save'}
          </button>
        </div>
      </div>
      <BottomNav active="" onNavigate={goToTab} />
    </PlainPage>
  )
}
