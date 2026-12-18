import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import '../styles/wordmark.css'

// Coordinates are optical baselines in the same 3730-unit design space.
// These are visual interpretations of the suffix, not translations.
const variants = [
  ['LIER', 'Latin', 1717, 878, 1000],
  ['लायर', 'Devanagari', 1770, 858, 770],
  ['ライアー', 'Japanese', 1730, 675, 442],
  ['LIÉR', 'Latin', 1758, 878, 950],
  ['리어', 'Korean', 1800, 852, 866],
  ['ЛИЕР', 'Cyrillic', 1775, 748, 620],
]

export default function Wordmark() {
  const button = useRef(null)
  useEffect(() => {
    const node = button.current
    const layers = [...node.querySelectorAll('.suffix')]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let current = 0
    let mode = null
    let timer
    let motion

    function show(next) {
      motion?.kill()
      const previous = current
      current = next
      layers.forEach((layer,i) => {
        layer.style.visibility = i === next || i === previous ? 'visible' : 'hidden'
      })
      if (reduced.matches || previous === next) {
        layers[previous].style.visibility = 'hidden'
        layers[next].style.visibility = 'visible'
        gsap.set(layers[next], { y: 0 })
        return
      }
      motion = gsap.timeline({ defaults: { duration: .31, ease: 'power2.inOut' } })
        .to(layers[previous], { y: -1040 }, 0)
        .fromTo(layers[next], { y: 1040 }, { y: 0, ease: 'power3.out' }, .105)
        .set(layers[previous], { visibility: 'hidden' })
    }
    function stop() {
      clearTimeout(timer)
      mode = null
      show(0)
    }
    function advance() {
      show((current+1) % layers.length)
      if (mode === 'once' && current === 0) mode = null
      if (mode) timer = setTimeout(advance, 950)
    }
    function enter(event) {
      if (event.pointerType !== 'mouse' || reduced.matches || mode) return
      mode = 'hover'
      advance()
    }
    function leave() {
      if (mode === 'hover') stop()
    }
    function activate() {
      if (reduced.matches) advance()
      else if (mode) stop()
      else {
        mode = 'once'
        advance()
      }
    }
    function visibility() {
      if (document.hidden) stop()
    }
    function key(event) {
      if (event.key === 'Escape') stop()
    }
    node.addEventListener('pointerenter', enter)
    node.addEventListener('pointerleave', leave)
    node.addEventListener('click', activate)
    node.addEventListener('keydown', key)
    node.addEventListener('blur', stop)
    document.addEventListener('visibilitychange', visibility)
    reduced.addEventListener('change', stop)
    return () => {
      clearTimeout(timer)
      motion?.kill()
      node.removeEventListener('pointerenter', enter)
      node.removeEventListener('pointerleave', leave)
      node.removeEventListener('click', activate)
      node.removeEventListener('keydown', key)
      node.removeEventListener('blur', stop)
      document.removeEventListener('visibilitychange', visibility)
      reduced.removeEventListener('change', stop)
    }
  }, [])

  return <button className="wordmark" ref={button} aria-label="OUTLIER." aria-describedby="mark-hint">
    <span className="sr" id="mark-hint">Activate to change the lettering. Escape restores English.</span>
    <svg aria-hidden="true" viewBox="0 0 3730 1040">
      <text x="-24" y="878">OUT</text>
      {variants.map(([text,script,x,y,size],index) =>
        <g key={text} className="suffix" visibility={index ? 'hidden' : 'visible'}>
          <text x={x} y={y} className={script} fontSize={size}>{text}</text>
        </g>)}
      <text x="3449" y="878">.</text>
    </svg>
  </button>
}
