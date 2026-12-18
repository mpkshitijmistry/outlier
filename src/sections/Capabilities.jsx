import { Fragment, useState, useSyncExternalStore } from 'react'
import { capabilities } from '../data/capabilities'
import BusinessCharts from '../components/BusinessCharts'
import '../styles/capabilities.css'

const compact = matchMedia('(max-width: 54rem)')
function subscribe(callback) {
  compact.addEventListener('change', callback)
  return () => compact.removeEventListener('change', callback)
}

function Boundary() {
  const vertices = [[0,74],[16,56],[29,63],[45,29],[58,46],[76,18],[88,34],[100,10]]
  const path = 'M' + vertices.join(' L')
  return <div className="boundary" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d={path} stroke="currentColor" fill="none" vectorEffect="non-scaling-stroke" />
      <path className="surface" d={path+' V100 H0 Z'} fill="currentColor" />
    </svg>
    {vertices.slice(1,-1).map(([x,y]) => <i key={x} style={{ left:x+'%', top:y+'%' }} />)}
  </div>
}

function List({ title, items }) {
  return <div>
    <h4 className="label">{title}</h4>
    <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
  </div>
}

export default function Capabilities() {
  const mobile = useSyncExternalStore(subscribe, () => compact.matches)
  const [expanded, setExpanded] = useState([0])
  const active = expanded.at(-1) ?? 0

  return <>
    <Boundary />
    <section className="capabilities" id="capabilities" tabIndex={-1} aria-labelledby="chapter-title">
      <div className="chapter">
        <div className="label">002 / The capabilities</div>
        <div className="chapter-intro">
          <h2 id="chapter-title">The art of<br /><em>understanding.</em></h2>
          <p>Behind every number is a business decision. We connect the dots between what happened, why it happened and what you should do next.</p>
        </div>
        <div className="services">
          {capabilities.map((service,i) => {
            const selected = mobile ? expanded.includes(i) : active === i
            return <Fragment key={service.name}>
              <button className="service" style={{ gridRow: mobile ? 'auto' : i+1 }}
                aria-expanded={selected} aria-controls={'panel-'+i}
                aria-disabled={!mobile && selected}
                onClick={() => setExpanded(old => mobile
                  ? old.includes(i) ? old.filter(n => n !== i) : [...old,i]
                  : [i])}>
                <span className="service-text">
                  <b>0{i+1}</b> / {service.name}
                  <span aria-hidden="true">{selected ? '\u2212' : '+'}</span>
                </span>
                {!mobile && !selected && <span className="service-text sweep" aria-hidden="true">
                  <b>0{i+1}</b> / {service.name}<span>{'\u2192'}</span>
                </span>}
              </button>
              <article id={'panel-'+i} inert={!selected} aria-label={service.name}>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <BusinessCharts index={i} />
                <div className="scope">
                  <List title="Business questions" items={service.questions} />
                  <List title="Potential deliverables" items={service.outputs} />
                </div>
              </article>
            </Fragment>
          })}
        </div>
        <div className="chapter-end">
          <span className="label">Data into direction.</span>
          <p>Good data answers questions.<br /><em>Better intelligence changes decisions.</em></p>
        </div>
      </div>
    </section>
  </>
}
