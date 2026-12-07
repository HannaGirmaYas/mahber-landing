import { useEffect, useRef, useState } from 'react'
import { useMagnetic } from '../hooks/useMagnetic.ts'
import { useStudioClock } from '../hooks/useStudioClock.ts'
import { navLinks } from '../studio.ts'
import { applyTheme, currentTheme, type Theme } from '../theme.ts'
import { Mark } from './Mark.tsx'

export function Nav() {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>(() => currentTheme())
  const light = theme === 'light'
  const switchTheme = () => {
    const next = light ? 'dark' : 'light'
    applyTheme(next)
    setTheme(next)
  }
  const cta = useRef<HTMLAnchorElement>(null)
  const menuCta = useRef<HTMLAnchorElement>(null)
  useMagnetic(cta)
  useMagnetic(menuCta)
  const { time, zone } = useStudioClock()

  useEffect(() => {
    document.body.classList.toggle('nav-open', open)
    return () => document.body.classList.remove('nav-open')
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className="nav">
        <a className="wordmark" href="#top">
          <Mark />
          <span>Mahber Studio</span>
        </a>
        <nav className="nav-links" aria-label="Primary">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <p className="nav-clock" aria-hidden="true">
          <span>Local</span>
          <time>{time}</time>
          <span>{zone}</span>
        </p>
        <button
          type="button"
          className="theme-toggle"
          aria-pressed={light}
          aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
          onClick={switchTheme}
        >
          {light ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M16 3.5A8 8 0 1 0 20.5 16 6.5 6.5 0 0 1 16 3.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
              <path
                d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
        <a ref={cta} className="btn nav-cta" href="#contact">
          Start a Project
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </header>
      <div id="mobile-nav" className={open ? 'mobile-nav is-open' : 'mobile-nav'} hidden={!open}>
        <nav aria-label="Mobile">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>
        <p className="mobile-clock">
          <span>Local studio time</span>
          <time>
            {time} {zone}
          </time>
        </p>
        <a ref={menuCta} className="btn" href="#contact" onClick={() => setOpen(false)}>
          Start a Project
        </a>
      </div>
    </>
  )
}
