// Light / dark theme. Dark is the default. The choice is stored in localStorage and applied to <html data-theme>
// before first paint by the inline script in nuxt.config.ts, so there is no flash on reload.
export type Theme = 'dark' | 'light'
const KEY = 'salaar.theme'
const COLORS: Record<Theme, string> = { dark: '#161B21', light: '#F3F0E8' }

export function useTheme() {
  const theme = useState<Theme>('theme', () => 'dark')

  function apply(t: Theme) {
    theme.value = t
    if (!import.meta.client) return
    const el = document.documentElement
    if (t === 'light') el.setAttribute('data-theme', 'light')
    else el.removeAttribute('data-theme')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLORS[t])
    try { localStorage.setItem(KEY, t) } catch { /* private mode */ }
  }

  /** Call once on the client after mount to sync state with what the head script applied. */
  function init() {
    theme.value = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
  }
  const toggle = () => apply(theme.value === 'light' ? 'dark' : 'light')

  return { theme, toggle, init, apply }
}
