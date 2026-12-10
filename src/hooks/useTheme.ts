import { useEffect } from 'react'
import { resolveTheme, useThemeStore } from '../store/themeStore'

/** Aplica o tema resolvido no atributo data-theme do <html>. */
export function useTheme() {
  const theme = useThemeStore((s) => s.theme)
  const cycleTheme = useThemeStore((s) => s.cycleTheme)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(theme, media.matches)
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])

  return { theme, cycleTheme }
}
