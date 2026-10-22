import { useEffect, useState } from 'react'
import { paletteForTheme, savedTheme, THEME_CHANGE } from '../utils/theme.js'

// The active colour palette, kept in sync with the save/load theme flows.
export function usePalette() {
  const [palette, setPalette] = useState(() => paletteForTheme(savedTheme()))

  useEffect(() => {
    const update = () => setPalette(paletteForTheme(savedTheme()))
    window.addEventListener(THEME_CHANGE, update)
    return () => window.removeEventListener(THEME_CHANGE, update)
  }, [])

  return palette
}
