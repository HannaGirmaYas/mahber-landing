import { useLayoutEffect, useRef } from 'react'
import { useMagnetic } from '../hooks/useMagnetic.ts'
import { gsap, reducedMotion } from '../motion.ts'
import { GridField } from './GridField.tsx'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const cta = useRef<HTMLAnchorElement>(null)
  useMagnetic(cta)

  useLayoutEffect(() => {
    const scope = root.current
    if (!scope || reducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.from('.hero-copy h1, .hero-copy p, .hero-actions', {
        y: 28,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.3,
      })
    }, scope)

    const failsafe = window.setTimeout(() => {
      scope.querySelectorAll<HTMLElement>('.hero-copy h1, .hero-copy p, .hero-actions').forEach((node) => {
        if (Number(gsap.getProperty(node, 'opacity')) > 0.05) return
        gsap.killTweensOf(node)
        node.style.removeProperty('transform')
        node.style.removeProperty('opacity')
      })
    }, 2200)

    return () => {
      window.clearTimeout(failsafe)
      ctx.revert()
    }
  }, [])

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero-stage">
        <GridField />
        <div className="hero-copy">
          <h1>
            Digital ideas. <span>Thoughtfully built.</span>
          </h1>
          <p>
            We are Mahber Studio, a software and digital product studio helping businesses bring ideas to life through thoughtful design and technology.
          </p>
          <div className="hero-actions">
            <a ref={cta} className="btn pri" href="#contact">
              Start a project
            </a>
            <a className="btn" href="#services">
              Explore what we do
            </a>
          </div>
        </div>
        <p className="hero-meta">scroll to explode · hover a module</p>
      </div>
    </section>
  )
}
