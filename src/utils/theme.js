// Light, dark or system theme. The choice is saved on the user's profile and
// cached on this device, so the app opens in the right theme before the
// profile loads.

const KEY = 'lto-theme'
export const THEME_CHANGE = 'lto-theme-change'

export function savedTheme() {
  try {
    return localStorage.getItem(KEY) || 'light'
  } catch {
    return 'light'
  }
}

export function rememberTheme(theme) {
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Not saved on this device; the profile still has it.
  }
  window.dispatchEvent(new Event(THEME_CHANGE))
}

const systemIsDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false

// Light, dark and system use the original orange identity. The fruit palettes
// are choices in the same list, so they always render in light mode.
export function paletteForTheme(theme) {
  return ['avocado', 'mango', 'strawberry', 'blueberry'].includes(theme) ? theme : 'orange'
}

export function applyTheme(theme) {
  const dark = theme === 'dark' || (theme === 'system' && systemIsDark())
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.dataset.palette = paletteForTheme(theme)
}
