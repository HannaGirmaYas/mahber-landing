import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, reducedMotion, ScrollTrigger } from '../motion.ts'

const pages = {
  about:
    'Harbor Clinic sees neighbors by appointment. This page says what the clinic does and who it is for.',
  contact: 'Call the desk or send a note. The page tells a visitor how to reach the clinic.',
} as const

function SitePreview() {
  const [page, setPage] = useState<keyof typeof pages>('about')

  return (
    <div className="site">
      <div className="site-bar">
        <span>Example / Website</span>
        <span>Harbor Clinic</span>
      </div>
      <div className="site-body">
        <p className="site-title">Care, close to home.</p>
        <p className="site-deck">{pages[page]}</p>
      </div>
      <div className="site-toggle" role="group" aria-label="Pages on the sample site">
        <button type="button" aria-pressed={page === 'about'} onClick={() => setPage('about')}>
          About
        </button>
        <button type="button" aria-pressed={page === 'contact'} onClick={() => setPage('contact')}>
          Contact
        </button>
      </div>
      <p className="site-fine">Example of the kind of site. Nothing is sent.</p>
    </div>
  )
}

const visits = [
  {
    time: '09:00',
    name: 'Amina Bekele',
    status: 'Waiting',
    owner: 'Dr. Hailu',
    note: 'First visit. The intake form is still open, and the desk has the next step.',
  },
  {
    time: '09:40',
    name: 'Jonas Bekele',
    status: 'In room',
    owner: 'Nurse Sara',
    note: 'Follow-up. The results are in, and Sara has the visit until the note is filed.',
  },
  {
    time: '10:20',
    name: 'Marta Tadesse',
    status: 'Done',
    owner: 'Dr. Hailu',
    note: 'The visit is closed. The note is filed, and nothing is waiting on the desk.',
  },
  {
    time: '11:00',
    name: 'Yonas Alemu',
    status: 'Waiting',
    owner: 'Front desk',
    note: 'New patient. The chart still needs to be opened before the clinician is called.',
  },
] as const

function BoardPreview() {
  const [active, setActive] = useState(0)
  const visit = visits[active]

  return (
    <div className="board">
      <div className="board-list" role="group" aria-label="Appointments">
        {visits.map((item, index) => (
          <button key={item.time} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>
            <small>
              {item.time} · {item.status}
            </small>
            <strong>{item.name}</strong>
            <small>{item.owner}</small>
          </button>
        ))}
      </div>
      <aside className="board-note">
        <span>{visit.name}</span>
        <p>{visit.note}</p>
      </aside>
    </div>
  )
}

const tasks = ['Confirm the 09:40 visit', 'Write the visit note', 'Send the next step'] as const

function HandsetPreview() {
  const [screen, setScreen] = useState<'Today' | 'Note'>('Today')
  const [done, setDone] = useState<string[]>([])

  return (
    <div className="handset-wrap">
      <div className="handset">
        <p className="handset-status">
          <span>Harbor</span>
          <span>App</span>
        </p>
        <div className="handset-screen">
          {screen === 'Today' ? (
            <ul>
              {tasks.map((task) => {
                const on = done.includes(task)
                return (
                  <li key={task}>
                    <button
                      type="button"
                      className="check"
                      aria-pressed={on}
                      onClick={() =>
                        setDone((current) =>
                          current.includes(task) ? current.filter((item) => item !== task) : [...current, task],
                        )
                      }
                    >
                      <span>{task}</span>
                      <span className="tick" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="visit-note">Amina is in at 09:00. The note stays on the visit, in the app the clinician keeps.</p>
          )}
        </div>
        <div className="handset-tabs" role="group" aria-label="App sections">
          {(['Today', 'Note'] as const).map((item) => (
            <button key={item} type="button" aria-pressed={screen === item} onClick={() => setScreen(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const replies = {
  book: 'The next open visit is tomorrow at 09:00. Reply with a name and the bot holds it.',
  desk: 'The desk answers on this chat through the afternoon. Send the question and a name.',
} as const

function ChatPreview() {
  const [choice, setChoice] = useState<keyof typeof replies | null>(null)

  return (
    <div className="chat">
      <p className="bubble bubble-user">What time are you open?</p>
      <div className="bubble bubble-bot">
        <p>Harbor Clinic is open 8 to 5 on weekdays. What should we do next?</p>
        <div className="chat-choices" role="group" aria-label="Bot replies">
          <button type="button" aria-pressed={choice === 'book'} onClick={() => setChoice('book')}>
            Book a visit
          </button>
          <button type="button" aria-pressed={choice === 'desk'} onClick={() => setChoice('desk')}>
            Ask the desk
          </button>
        </div>
      </div>
      {choice ? <p className="bubble bubble-bot">{replies[choice]}</p> : null}
    </div>
  )
}

const practices = [
  {
    index: '01',
    title: 'Strategy',
    detail: 'We learn the business and decide what the product has to do.',
  },
  {
    index: '02',
    title: 'Design',
    detail: 'We shape an experience that is clear for the people using it.',
  },
  {
    index: '03',
    title: 'Development',
    detail: 'We build the product and refine it with you before launch.',
  },
  {
    index: '04',
    title: 'Support',
    detail: 'We stay after launch to fix issues and keep improving it.',
  },
] as const

const products = [
  {
    index: '01',
    title: 'Websites & Digital Experiences',
    body: [
      'Your website is often the first interaction someone has with your business. We design and develop websites that communicate your value, establish credibility and make it easy for people to take action.',
      'From landing pages to full business websites, we build digital experiences with purpose.',
    ],
    meta: 'Website',
    caption: 'Switch About and Contact. The paragraph changes with the page.',
    preview: <SitePreview />,
  },
  {
    index: '02',
    title: 'Dashboards & Digital Platforms',
    body: [
      'Make complex operations easier to manage. We build dashboards and digital platforms that bring information, workflows and everyday business activities into one place.',
      'Designed around how your team actually works, not just how things look on screen.',
    ],
    meta: 'Dashboard',
    caption: 'Select an appointment. The note shows who has the next step.',
    preview: <BoardPreview />,
  },
  {
    index: '03',
    title: 'Mobile Applications',
    body: [
      'Take your business beyond the desktop. We design and develop mobile applications that put essential services, tools and experiences directly into people’s hands.',
      'From initial concept to a functional application, we help turn ideas into products people can use.',
    ],
    meta: 'App',
    caption: 'Open Today or Note, and check an item to mark it done.',
    preview: <HandsetPreview />,
  },
  {
    index: '04',
    title: 'Telegram Bots & Automation',
    body: [
      'Make everyday interactions simpler. We develop Telegram bots that help businesses communicate with customers, automate routine tasks and make services more accessible.',
      'From automated responses to bookings and customer interactions, we build solutions that save time and reduce friction.',
    ],
    meta: 'Bot',
    caption: 'Choose a reply. The bot sends the next step in the thread.',
    preview: <ChatPreview />,
  },
]

function setPanelState(nodes: HTMLElement[], index: number) {
  nodes.forEach((node, nodeIndex) => {
    const on = nodeIndex === index
    node.setAttribute('aria-hidden', on ? 'false' : 'true')
    node.inert = !on
  })
}

export function Services() {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLParagraphElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const section = root.current
    const pinned = pin.current
    if (!section || !pinned || reducedMotion()) return

    const copies = Array.from(section.querySelectorAll<HTMLElement>('[data-copy]'))
    const frames = Array.from(section.querySelectorAll<HTMLElement>('[data-frame]'))
    const count = copies.length
    if (count < 2 || frames.length !== count) return

    const practiceCards = Array.from(section.querySelectorAll<HTMLElement>('[data-practice]'))
    const practiceLine = section.querySelector<HTMLElement>('.practice-line span')
    let practiceMotion: gsap.core.Timeline | null = null
    const playPractices = () => {
      if (practiceMotion) return
      practiceMotion = gsap.timeline()
      if (practiceLine) {
        practiceMotion.fromTo(practiceLine, { scaleX: 0 }, { scaleX: 1, duration: 0.75, ease: 'power2.out' }, 0)
      }
      practiceMotion.fromTo(
        practiceCards,
        { y: 18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.1, ease: 'power3.out' },
        0.08,
      )
    }
    const practiceIntro = ScrollTrigger.create({
      trigger: section.querySelector('.practices'),
      start: 'top 82%',
      once: true,
      onEnter: playPractices,
    })
    if (practiceIntro.progress > 0) {
      playPractices()
    } else {
      gsap.set(practiceCards, { y: 18, autoAlpha: 0 })
      if (practiceLine) gsap.set(practiceLine, { scaleX: 0 })
    }

    const mm = gsap.matchMedia()
    mm.add('(min-width: 960px)', () => {
      gsap.set([copies[0], frames[0]], { autoAlpha: 1, y: 0 })
      gsap.set(copies.slice(1), { autoAlpha: 0 })
      gsap.set(frames.slice(1), { autoAlpha: 0, y: 28 })
      setPanelState(copies, 0)
      setPanelState(frames, 0)

      let current = 0
      const apply = (index: number) => {
        setPanelState(copies, index)
        setPanelState(frames, index)
        if (progress.current) progress.current.textContent = `0${index + 1} / 0${count}`
      }
      const syncLabel = () => {
        let index = 0
        let strongest = -1
        copies.forEach((node, nodeIndex) => {
          const opacity = Number(gsap.getProperty(node, 'opacity'))
          if (opacity > strongest) {
            strongest = opacity
            index = nodeIndex
          }
        })
        if (index !== current) {
          current = index
          apply(index)
        }
      }
      gsap.ticker.add(syncLabel)

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: pinned,
          pin: pinned,
          start: 'top top',
          end: `+=${(count - 1) * 110}%`,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`
          },
        },
      })

      timeline.to({}, { duration: 0.7 })
      for (let index = 0; index < count - 1; index += 1) {
        const label = `step${index}`
        timeline
          .add(label)
          .to(copies[index], { autoAlpha: 0, duration: 0.45 }, label)
          .to(frames[index], { autoAlpha: 0, y: -24, duration: 0.45 }, label)
          .to(copies[index + 1], { autoAlpha: 1, duration: 0.45 }, `${label}+=0.12`)
          .to(frames[index + 1], { autoAlpha: 1, y: 0, duration: 0.45 }, `${label}+=0.12`)
          .to({}, { duration: 0.7 })
      }

      return () => {
        gsap.ticker.remove(syncLabel)
        ;[...copies, ...frames].forEach((node) => {
          node.removeAttribute('aria-hidden')
          node.inert = false
        })
        if (bar.current) bar.current.style.transform = ''
        timeline.scrollTrigger?.kill()
        timeline.kill()
      }
    })

    return () => {
      practiceMotion?.kill()
      practiceIntro.kill()
      mm.revert()
    }
  }, [])

  return (
    <section className="section services" id="services" ref={root}>
      <header className="section-head services-head">
        <div>
          <h2>What we do</h2>
          <p className="lede">
            Technology that works for your business. Every business has different needs. We create digital solutions around the people, processes and goals behind them.
          </p>
        </div>
        <div className="practices">
          <div className="practice-line" aria-hidden="true">
            <span />
          </div>
          {practices.map((item) => (
            <article key={item.index} data-practice>
              <p className="idx">{item.index}</p>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </header>
      <div className="services-stage" ref={pin}>
        {products.map((product) => (
          <article className="product" key={product.index}>
            <div className="product-copy" data-copy>
              <p className="idx">{product.index}</p>
              <h3>{product.title}</h3>
              {product.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <figure className="product-frame" data-frame>
              <div className="frame-meta">
                <span>Example</span>
                <span>{product.meta}</span>
              </div>
              <div className="frame-body">{product.preview}</div>
              <figcaption className="preview-caption">{product.caption}</figcaption>
            </figure>
          </article>
        ))}
        <p className="progress" ref={progress}>
          01 / 04
        </p>
        <div className="scrub" aria-hidden="true">
          <span ref={bar} />
        </div>
      </div>
    </section>
  )
}
