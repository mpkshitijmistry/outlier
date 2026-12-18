import { useEffect, useRef, useState } from 'react'

// Seeded, synthetic observations around y = 420 - 0.45x.
function samples() {
  let seed = 71
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  return Array.from({ length: 206 }, () => {
    const x = 20 + 560 * (random() + random()) / 2
    const y = 420 - .45*x + (random()+random()+random()-1.5)*106
    return { x, y, r: 2 + random()*2.4 }
  }).sort((a,b) => a.x-b.x)
}
const points = samples()
const insight = "The most valuable insight isn't always where you expect it."

export default function Scatter() {
  const plot = useRef(null)
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(false)
  const shown = open || hover

  useEffect(() => {
    const svg = plot.current
    const media = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)')
    const dots = [...svg.querySelectorAll('.sample')]
    let frame, cursor
    const scales = points.map(() => 1)
    function draw() {
      frame = null
      let moving = false
      points.forEach(({x,y,r}, i) => {
        const proximity = cursor ? Math.max(0, 1-Math.hypot(x-cursor.x,y-cursor.y)/85) : 0
        const target = 1 + proximity**2 * 1.6
        const delta = target - scales[i]
        if (!delta) return
        const settled = Math.abs(delta) < .01
        scales[i] = settled ? target : scales[i] + delta*.22
        dots[i].setAttribute('r', r*scales[i])
        if (!settled) moving = true
      })
      if (moving) frame = requestAnimationFrame(draw)
    }
    function move(event) {
      if (!media.matches || event.pointerType === 'touch') return
      cursor = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse())
      frame ??= requestAnimationFrame(draw)
    }
    function reset() {
      cursor = null
      cancelAnimationFrame(frame)
      frame = null
      if (media.matches) draw()
      else dots.forEach((dot,i) => {
        scales[i] = 1
        dot.setAttribute('r', points[i].r)
      })
    }
    svg.addEventListener('pointermove', move)
    svg.addEventListener('pointerleave', reset)
    media.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      svg.removeEventListener('pointermove', move)
      svg.removeEventListener('pointerleave', reset)
      media.removeEventListener('change', reset)
    }
  }, [])

  return <figure className="scatter">
    <svg ref={plot} viewBox="0 0 600 500" role="img" aria-label="Conceptual scatter plot with one point far above an upward trend">
      <g className="field">
        <defs><pattern id="mesh" width="50" height="50" patternUnits="userSpaceOnUse">
          <path d="M0 50V0H50" fill="none" stroke="currentColor" strokeOpacity=".25" />
        </pattern></defs>
        <rect width="600" height="500" fill="url(#mesh)" stroke="var(--border)" />
        <path d="M0 420L600 150" stroke="currentColor" strokeDasharray="5 5" opacity=".55" />
        {[0,600].flatMap(x => [0,500].map(y =>
          <path key={x+'-'+y} d={`M${x-6} ${y}h12m-6 -6v12`} stroke="currentColor" />))}
      </g>
      {points.map(({x,y,r},i) => <circle className="sample" key={i} cx={x} cy={y} r={r} fill="currentColor" />)}
      <g className="annotation">
        <path d="M361 82L405 38H565" fill="none" stroke="currentColor" />
        <text x="410" y="28" fill="currentColor">THE OUTLIER</text>
        <circle cx="350" cy="95" r="21" fill="none" stroke="currentColor" strokeOpacity=".45" />
      </g>
    </svg>
    <button className="target" aria-label="The outlier" aria-expanded={shown} aria-controls="insight"
      aria-describedby="insight"
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true) }}
      onPointerLeave={() => setHover(false)}
      onFocus={e => { if (e.target.matches(':focus-visible')) setOpen(true) }}
      onBlur={() => setOpen(false)}
      onClick={() => { setHover(false); setOpen(!open) }}
      onKeyDown={e => { if (e.key === 'Escape') { setHover(false); setOpen(false) } }} />
    <div id="insight" hidden={!shown}>{insight}</div>
    <figcaption className="label detail"><span>Fig. 01 / Conceptual data</span><span>N = {points.length+1}</span></figcaption>
  </figure>
}
