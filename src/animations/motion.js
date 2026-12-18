import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

// Motion reference for future phases: https://monument.tv/
export function startMotion() {
  gsap.registerPlugin(ScrollTrigger)
  const lenis = new Lenis({ syncTouch: false, anchors: false, allowNestedScroll: true })
  const tick = seconds => lenis.raf(seconds * 1000)
  const stopMomentum = () => lenis.scrollTo(window.scrollY, { immediate: true, force: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  const events = ['keydown', 'focusin', 'hashchange', 'popstate']
  events.forEach(event => window.addEventListener(event, stopMomentum))
  return () => {
    events.forEach(event => window.removeEventListener(event, stopMomentum))
    gsap.ticker.remove(tick)
    lenis.destroy()
  }
}
