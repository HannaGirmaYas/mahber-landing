export type Theme = 'light' | 'dark'

const storageKey = 'mahber-theme'

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f4f7f3' : '#121614')
  try {
    localStorage.setItem(storageKey, theme)
  } catch {
    /* storage can be blocked; the attribute still updates this page */
  }
}
