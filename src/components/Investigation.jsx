import { route, allocation, share } from '../data/revenue'

// Illustrations are independent of the research records.
const quarters = [
  { revenue: 60, cost: 36 }, { revenue: 80, cost: 52 },
  { revenue: 100, cost: 72 }, { revenue: 120, cost: 96 },
]
const buyers = [100, 54, 37, 26]
const stages = [['Website', 8000], ['Add to cart', 3200], ['Checkout', 1600], ['Purchase', 640]]

function Margin() {
  return <>
    <div className="plate-key">Revenue (USD) / Gross margin</div>
    <div className="quarters">
      {quarters.map(({ revenue, cost }, i) => {
        const margin = Math.round(100*(revenue-cost)/revenue)
        return <div key={i}>
          <span>Q{i+1}</span>
          <div className="up"><b>${revenue}k</b><i style={{height: revenue/1.5+'%'}} /></div>
          <div className="down"><i style={{height: margin*1.8+'%'}} />{margin}%</div>
        </div>
      })}
    </div>
  </>
}

function Cohort() {
  return <>
    <div className="plate-key">Active buyers / 100 first-time buyers</div>
    <div className="buyers">{buyers.map((count,i) =>
      <div key={i}>M{i}
        <svg aria-hidden="true" viewBox="0 0 100 100">
          {Array.from({length:buyers[0]},(_,j) =>
            <circle key={j} cx={5+j%10*10} cy={5+Math.floor(j/10)*10} r="3.6"
              fill="currentColor" opacity={j<count ? 1 : .13} />)}
        </svg>
        <b>{count}%</b>
      </div>)}</div>
  </>
}

function Sessions() {
  return <>
    <div className="plate-key">Sessions by funnel stage</div>
    {stages.map(([name,count]) => {
      const rate = count/stages[0][1]*100
      return <div key={name} className="session-row">
        <span>{name}</span><span>{count.toLocaleString('en-US')} / {rate}%</span>
        <i style={{width: rate+'%'}} />
      </div>
    })}
  </>
}

const illustrations = { margin: Margin, cohort: Cohort, sessions: Sessions }

export function ResearchPlan({ study }) {
  return <details>
    <summary className="label">Behind the investigation <span className="sr">{study.title}</span></summary>
    <div className="research-plan">
      <div>
        <h4 className="label">Research objective</h4>
        <p>{study.businessProblem}</p>
        <p>{study.objective}</p>
      </div>
      <div>
        <h4 className="label">Planned methods</h4>
        <ul>{study.plannedMethods.map(method => <li key={method}>{method}</li>)}</ul>
      </div>
      <div>
        <h4 className="label">Reading the chart</h4>
        <p>{study.chartNote}</p>
      </div>
    </div>
  </details>
}

export default function Investigation({ study }) {
  if (study.id === '001' && import.meta.env.STUDY_ENABLED) {
    return <article className="investigation" aria-labelledby={study.slug}>
      <a className="study-link" href={route} aria-labelledby={study.slug + ' explore-study'}>
        <div className="study-meta label reveal">
          <span>Investigation / 001</span><span>E-commerce / Profitability</span><strong>Demonstration / FY 2025</strong>
        </div>
        <div className="study-body">
          <div>
            <h3 id={study.slug}>{study.title}</h3>
            <p className="question">{study.prompt}</p>
            <span className="label" id="explore-study">Explore the investigation ↗</span>
          </div>
          <figure className="plate reveal">
            <div className="plate-key">Where each dollar goes</div>
            {allocation.map(([name, value], i) => <div className="session-row" key={name}>
              <span>{name}</span><span>{share(value)}</span>
              <i style={{width: share(value), justifySelf: 'start', background: i === 3 ? 'var(--acid-lime)' : undefined}} />
            </div>)}
            <figcaption className="label">Share of net revenue / FY 2025</figcaption>
          </figure>
        </div>
      </a>
      <details>
        <summary className="label">Behind the investigation <span className="sr">{study.title}</span></summary>
        <p>What does an e-commerce business keep after discounts, returns and operating costs?</p>
        <a className="study-link label" href={route}>Read Beyond Revenue ↗</a>
      </details>
    </article>
  }
  const Graphic = illustrations[study.concept]
  return <article className="investigation" aria-labelledby={study.slug}>
    <div className="study-meta label reveal">
      <span>Investigation {study.id}</span>
      <span>{study.category}</span>
      <strong>{study.status}</strong>
    </div>
    <div className="study-body">
      <div>
        <h3 id={study.slug}>{study.title}</h3>
        <p className="question">{study.prompt}</p>
        <p className="label tools">Planned tools / {study.plannedTools}</p>
      </div>
      <figure className="plate reveal">
        <Graphic />
        <figcaption className="label">Illustrative data / No research findings</figcaption>
      </figure>
    </div>
    <ResearchPlan study={study} />
  </article>
}
