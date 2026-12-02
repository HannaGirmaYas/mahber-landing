import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { gsap, reducedMotion } from '../motion.ts'

const reasons = [
  {
    title: 'Built around your needs.',
    body: 'No one-size-fits-all solutions. We take the time to understand your business and build around what actually matters.',
  },
  {
    title: 'Clarity at every stage.',
    body: 'We believe the process should be as straightforward as the final product. You’ll know what we’re building, why we’re building it and what comes next.',
  },
  {
    title: 'People involved in the process.',
    body: 'We work collaboratively, keeping communication open and making sure your input is part of the final result.',
  },
  {
    title: 'Here beyond launch.',
    body: 'We don’t believe in simply handing over a product and walking away. We’re available to help keep things running and address issues as they arise.',
  },
] as const

const questions = [
  {
    title: 'What kind of projects do you take on?',
    body: 'We work on websites, landing pages, dashboards, digital platforms, mobile applications and Telegram bots. If you have a digital product idea that doesn’t fit neatly into one of these categories, we’re happy to discuss it.',
  },
  {
    title: 'I only have an idea. Can we still work together?',
    body: 'Absolutely. You don’t need to have everything figured out before reaching out. We can start with a conversation about your idea, explore what’s possible and help define the next steps.',
  },
  {
    title: 'How long does a project take?',
    body: 'It depends on the scope, complexity and requirements of the project. Once we understand what you need, we can discuss a realistic timeline and milestones.',
  },
  {
    title: 'Will I be involved during development?',
    body: 'Yes. We believe in collaborative development. You’ll have opportunities to review the product, share feedback and request refinements before the final launch.',
  },
  {
    title: 'Do you provide support after launch?',
    body: 'Yes. We provide technical support for the products we build, helping address issues that arise after launch.',
  },
  {
    title: 'How do I get started?',
    body: 'Simply reach out through our contact form. Tell us a little about your business or idea, and we’ll get back to you to arrange an initial conversation.',
  },
] as const

const faqWait = 5000

function Faq() {
  const copy = useRef<HTMLDivElement>(null)
  const skip = useRef(true)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const question = questions[active]

  useEffect(() => {
    if (reducedMotion() || paused) return
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % questions.length)
    }, faqWait)
    return () => window.clearTimeout(timer)
  }, [active, paused])

  useLayoutEffect(() => {
    const node = copy.current
    if (!node || reducedMotion()) return
    if (skip.current) {
      skip.current = false
      return
    }
    const tween = gsap.fromTo(
      node,
      { y: 14, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.35, ease: 'power4.out' },
    )
    return () => {
      tween.kill()
      gsap.set(node, { clearProps: 'transform,opacity,visibility' })
    }
  }, [active])

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight'
    const back = event.key === 'ArrowUp' || event.key === 'ArrowLeft'
    if (!forward && !back) return
    event.preventDefault()
    const next = forward ? (index + 1) % questions.length : (index - 1 + questions.length) % questions.length
    setActive(next)
    const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    tabs?.[next]?.focus()
  }

  return (
    <section className="section" id="faq">
      <header className="section-head">
        <div>
          <h2>FAQ</h2>
        </div>
      </header>
      <div
        className="faq"
        data-paused={paused ? '' : undefined}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false)
        }}
      >
        <div className="faq-tabs" role="tablist" aria-label="Questions">
          {questions.map((item, index) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              id={`faq-tab-${index + 1}`}
              aria-selected={active === index}
              aria-controls="faq-panel"
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              {item.title}
            </button>
          ))}
        </div>
        <div className="faq-panel" role="tabpanel" id="faq-panel" aria-labelledby={`faq-tab-${active + 1}`}>
          <div className="faq-copy" ref={copy}>
            <h3>{question.title}</h3>
            <p>{question.body}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Trust() {
  return (
    <>
      <section className="section" id="why">
        <header className="section-head">
          <div>
            <h2>Why Mahber</h2>
            <p className="lede">
              A more thoughtful way to build. We believe good technology starts with understanding people and the problems they need to solve.
            </p>
          </div>
        </header>
        <div className="frames">
          {reasons.map((item) => (
            <article className="frame" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>
      <Faq />
    </>
  )
}
