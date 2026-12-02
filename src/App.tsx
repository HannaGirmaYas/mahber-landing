import { Footer } from './components/Footer.tsx'
import { Hero } from './components/Hero.tsx'
import { Marquee } from './components/Marquee.tsx'
import { Nav } from './components/Nav.tsx'
import { Process } from './components/Process.tsx'
import { Services } from './components/Services.tsx'
import { Trust } from './components/Trust.tsx'

export default function App() {
  return (
    <>
      <a className="skip" href="#top">
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Services />
        <Process />
        <Trust />
      </main>
      <Footer />
    </>
  )
}
