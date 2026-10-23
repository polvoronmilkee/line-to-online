import { useEffect, useState } from 'react'

// "Log out?" confirmation shown before any log out (the profile page and the
// customer and vendor header menus). Cancel is focused first, so a stray
// Enter keeps the user logged in. onConfirm does the actual log out.
export default function LogoutDialog({ open, onCancel, onConfirm, message = 'You’ll need to log in again to order or check your orders.' }) {
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (event) => event.key === 'Escape' && !busy && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onCancel])

  if (!open) return null

  async function handleConfirm() {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={() => !busy && onCancel()}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        aria-describedby="logout-message"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-t-2xl bg-lto-surface px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center shadow-xl sm:rounded-2xl sm:pb-6"
      >
        <p id="logout-title" className="font-display text-3xl tracking-wider text-lto-primary-ink uppercase">
          Log out?
        </p>
        <p id="logout-message" className="mt-2 text-sm text-neutral-600">
          {message}
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            autoFocus
            className="flex-1 rounded-2xl border-[1.5px] border-lto-primary-line py-3 text-sm font-bold text-lto-primary-ink hover:bg-lto-primary-soft disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className="flex-1 rounded-2xl bg-red-600 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-60"
          >
            {busy ? 'Logging out…' : 'Log Out'}
          </button>
        </div>
      </div>
    </div>
  )
}
