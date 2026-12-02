import { useLayoutEffect, useRef } from 'react'
import { gsap, reducedMotion } from '../motion.ts'

const steps = [
  {
    index: '01',
    title: 'Discover',
    summary: 'First, we listen.',
    body: 'We learn about your business, understand the challenges you’re facing and define what the product needs to achieve. Together, we establish the direction, scope and priorities before development begins.',
  },
  {
    index: '02',
    title: 'Design & Build',
    summary: 'With a clear direction in place, we move into design and development.',
    body: 'We turn ideas into functional experiences, keeping you involved throughout the process. You’ll have the opportunity to explore the product, share feedback and refine the details before launch.',
  },
  {
    index: '03',
    title: 'Launch & Support',
    summary: 'Going live is an important milestone, not the end of the relationship.',
    body: 'We help bring your product into the world and remain available to address technical issues, make improvements and support the product as it evolves.',
  },
] as const

export function Process() {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const scope = root.current
    if (!scope || reducedMotion()) return

    const cards = scope.querySelectorAll<HTMLElement>('[data-step]')
    const line = scope.querySelector<HTMLElement>('.step-line span')
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: scope,
        start: 'top 78%',
        toggleActions: 'play none none none',
      },
    })
    if (line) {
      timeline.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.out' }, 0)
    }
    timeline.from(
      cards,
      { y: 28, autoAlpha: 0, duration: 0.45, stagger: 0.14, ease: 'power4.out' },
      0.12,
    )

    return () => {
      timeline.scrollTrigger?.kill()
      timeline.kill()
      gsap.set(cards, { clearProps: 'transform,opacity,visibility' })
      if (line) gsap.set(line, { clearProps: 'transform' })
    }
  }, [])

  return (
    <section className="section" id="process">
      <header className="section-head">
        <div>
          <h2>How we work</h2>
          <p className="lede">
            Good products don’t happen by accident. Behind every successful digital product is a clear understanding of the problem it needs to solve. We bring structure to the process, working closely with you from the first conversation to the finished product.
          </p>
        </div>
      </header>
      <div className="steps-wrap" ref={root}>
        <div className="step-line" aria-hidden="true">
          <span />
        </div>
        <ol className="steps">
          {steps.map((step) => (
            <li key={step.index}>
              <div className="step-card" data-step>
                <h3>{step.title}</h3>
                <p className="summary">{step.summary}</p>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
