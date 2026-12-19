import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import Wordmark from '../components/Wordmark'
import IndexMenu from '../components/IndexMenu'
import Scatter from '../components/Scatter'
import '../styles/hero.css'

gsap.registerPlugin(useGSAP)

export default function Hero() {
  const root = useRef(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.mast', { opacity: 0, duration: .35 })
        .from('.rule', { scaleX: 0, transformOrigin: 'left', duration: .65, stagger: .22 }, 0)
        .from('.wordmark svg', { yPercent: 101, duration: .84 }, .09)
        .from('.field', { opacity: 0, duration: .55 }, .38)
        .from('.sample', { opacity: 0, duration: .35, stagger: { amount: .52 } }, .54)
        .from('.annotation, .target', { opacity: 0, duration: .4 }, 1.06)
        .from('.detail', { opacity: 0, y: 8, duration: .52, stagger: .055 }, 1.24)
      const finish = () => intro.progress(1)
      const container = root.current
      container.addEventListener('focusin', finish)
      return () => container.removeEventListener('focusin', finish)
    })
    return () => media.revert()
  }, { scope: root })

  return <div className="hero" id="introduction" tabIndex={-1} ref={root}>
    <header className="mast">
      <span className="label">Independent analytics studio</span>
      <IndexMenu />
    </header>
    <div className="rule" />
    <Wordmark />
    <div className="rule" />
    <div className="hero-content">
      <Scatter />
      <div className="support detail">
        <div className="label">001 / The unexpected</div>
        <h1>Beyond the<br /><em>obvious.</em></h1>
        <p>Turning complex data into clarity, direction and better business decisions.</p>
      </div>
    </div>
    <div className="rule" />
    <footer className="label detail">
      <span>Data / Intelligence / Strategy</span>
      <a href="#investigations">EXPLORE THE WORK <ArrowUpRight size={18} aria-hidden /></a>
    </footer>
  </div>
}
