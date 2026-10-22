import { useEffect, useState } from 'react'
import { useSession } from '../hooks/useSession.js'
import { getTheme } from '../services/authService.js'
import { applyTheme, rememberTheme, savedTheme, THEME_CHANGE } from '../utils/theme.js'

// Keeps the page in the signed-in user's theme: loads it from their profile,
// and follows the device when it's "system".
export default function ThemeSync() {
  const userId = useSession()?.user.id
  const [theme, setTheme] = useState(savedTheme)

  useEffect(() => {
    if (!userId) return
    getTheme(userId)
      .then((saved) => saved && saved !== savedTheme() && rememberTheme(saved))
      .catch(() => {})
  }, [userId])

  useEffect(() => {
    const update = () => setTheme(savedTheme())
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    window.addEventListener(THEME_CHANGE, update)
    media?.addEventListener('change', update)
    return () => {
      window.removeEventListener(THEME_CHANGE, update)
      media?.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  return null
}
