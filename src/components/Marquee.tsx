import { useLayoutEffect, useRef, useState } from 'react'
import { reducedMotion } from '../motion.ts'
import { stack } from '../studio.ts'

const speed = 70

export function Marquee() {
  const rail = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const offset = useRef(0)
  const [copies, setCopies] = useState(2)

  useLayoutEffect(() => {
    const railEl = rail.current
    const trackEl = track.current
    if (!railEl || !trackEl) return

    let active = true

    const fit = () => {
      if (!active || reducedMotion()) return
      railEl.classList.add('is-running')
      const set = trackEl.querySelector<HTMLElement>('.rail-set')
      const setWidth = set?.getBoundingClientRect().width ?? 0
      if (!setWidth) return
      const needed = Math.max(2, Math.ceil((railEl.clientWidth * 2) / setWidth))
      setCopies((current) => (current === needed ? current : needed))
    }

    fit()
    document.fonts?.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(railEl)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [])

  useLayoutEffect(() => {
    const railEl = rail.current
    const trackEl = track.current
    if (!railEl || !trackEl || reducedMotion()) return

    const set = trackEl.querySelector<HTMLElement>('.rail-set')
    if (!set) return

    railEl.classList.add('is-running')
    let loop = set.getBoundingClientRect().width
    let last = 0
    let frame = 0

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
      last = now
      if (loop > 0) {
        offset.current -= speed * dt
        while (offset.current <= -loop) offset.current += loop
        trackEl.style.transform = `translate3d(${offset.current}px,0,0)`
      }
      frame = requestAnimationFrame(tick)
    }

    const measure = () => {
      const next = set.getBoundingClientRect().width
      if (next > 0) loop = next
    }

    frame = requestAnimationFrame(tick)
    window.addEventListener('resize', measure)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
      railEl.classList.remove('is-running')
      trackEl.style.transform = ''
    }
  }, [copies])

  return (
    <div className="rail" ref={rail}>
      <div className="rail-track" ref={track}>
        {Array.from({ length: copies }, (_, copy) => (
          <div className="rail-set" key={copy} aria-hidden={copy > 0 ? true : undefined}>
            {stack.map((item) => (
              <span key={`${copy}-${item}`}>{item}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
