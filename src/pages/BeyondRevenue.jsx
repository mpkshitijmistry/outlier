import { useRef, useState } from 'react'
import IndexMenu from '../components/IndexMenu'
import { allocation, gross, money, profit, revenue, route, share } from '../data/revenue'
import '../styles/global.css'
import '../styles/hero.css'
import '../styles/revenue.css'

const assets = import.meta.env.STUDY_ASSETS
const reports = [
  { slug: 'executive-overview', title: 'Executive Overview', alt: 'FY 2025 Power BI overview of net revenue, gross profit, operating margin and orders' },
].filter(({ slug }) => assets.includes(slug + '.webp'))

function Dashboard({ report: { slug, title, alt } }) {
  const dialog = useRef(null)
  const [zoom, setZoom] = useState(false)
  const preview = route + '/' + slug + '.webp'
  const full = assets.includes(slug + '-full.webp') ? route + '/' + slug + '-full.webp' : preview
  return <figure className="report">
      <button className="sheet" aria-haspopup="dialog" aria-label={'Enlarge ' + title}
        onClick={() => dialog.current.showModal()}>
        <img loading="lazy" src={preview} alt={alt}
          srcSet={full === preview ? undefined : preview + ' 1206w, ' + full + ' 1809w'}
          sizes="(max-width: 768px) 90vw, 85vw" />
        <span className="label">Enlarge ↗</span>
      </button>
      <dialog ref={dialog} aria-label={title} onClose={() => setZoom(false)}>
        <div>
          <button onClick={() => dialog.current.close()}>Close ×</button>
          <button aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? 'Fit' : 'Zoom +'}</button>
        </div>
        <div className="viewport" tabIndex={0} role="region" aria-label="Dashboard image">
          <img loading="lazy" className={zoom ? 'zoom' : ''} src={full} alt={alt} />
        </div>
      </dialog>
    <figcaption className="label">{title} / Power BI / FY 2025</figcaption>
  </figure>
}

const findings = [
  ['Revenue is not profit.', 'For every dollar of net revenue, the business keeps just over 27 cents in operating profit after recorded costs.'],
  ['Product costs are the largest expense.', 'Adjusted product costs absorb 46.3% of net revenue, more than marketing and operating expenses combined.'],
  ['Discounts and returns matter.', 'Discounts reduce gross sales by $243,190.84. Refunds take a further $68,628.27 out of discounted sales. Recovered product costs enter the gross profit calculation separately.'],
]
const steps = [
  ['Preparation', 'Clean and validate seven interconnected datasets in Power Query.'],
  ['Modelling', 'Connect customers, orders, products, returns, marketing and expenses in a relational semantic model.'],
  ['Measurement', 'Define 34 DAX measures for financial and commercial performance.'],
  ['Intelligence', 'Bring the measures together in an interactive Power BI dashboard.'],
]
const questions = [
  'Which products contribute the most gross profit?',
  'How much revenue remains after discounts and returns?',
  'How much of net revenue goes to advertising?',
  'Do revenue and operating profit move together?',
  'Where should management look for profit leakage?',
]

function Rows({ items }) {
  return items.map(([heading, body], i) => <div className="ledger" key={heading}>
    <span className="label">0{i+1} /</span><h3>{heading}</h3><p>{body}</p>
  </div>)
}

export default function BeyondRevenue() {
  return <article className="revenue">
    <header className="mast">
      <a className="label" href="/#investigations">← Investigations</a>
      <IndexMenu home="/" />
    </header>
    <div className="register label"><a href="/">Outlier / Investigation 001</a><span>E-commerce / Profitability</span></div>
    <h1>Beyond <em>Revenue.</em></h1>
    <div className="spread">
      <p className="thesis">Revenue tells you what came in.<br /><strong>Profit tells you what stayed.</strong></p>
      <div>
        <p>An investigation into how discounts, returns, advertising and operating costs shape the financial health of an e-commerce business.</p>
        <p className="label note">Demonstration case study / FY 2025</p>
      </div>
    </div>
    {reports.length > 0 && <a href="#dashboard" className="jump label">
      <span>Executive Overview / Power BI ↓</span>
      <img src={route + '/' + reports[0].slug + '.webp'} alt={reports[0].title + ' dashboard preview'} />
    </a>}
    <section className="night">
      <h2 className="label">02 / The numbers</h2>
      <dl>{[['Net revenue',money(revenue)],['Gross profit',money(gross)],['Operating profit',money(profit)],['Operating profit margin',share(profit)]].map(([name,value]) =>
        <div key={name}><dt className="label">{name}</dt><dd>{value}</dd></div>)}</dl>
      <div className="register label"><span>15,000 orders</span><span>29,995 order items</span><span>3,904 purchasing customers</span></div>
    </section>
    <section className="spread">
      <h2>What does the business actually keep?</h2>
      <p>Discounts change what customers pay. Returns reverse part of the sale. Even after covering product costs, the business still has to pay for advertising and operations. Following a dollar through each step shows what remains.</p>
    </section>
    <section>
      <h2>Where the money goes.</h2>
      <div className="register label"><span>Net revenue / 100%</span>{money(revenue)}</div>
      <div className="allocation" aria-hidden="true">{allocation.map(([name,value,color]) =>
        <i key={name} style={{width: value / revenue * 100 + '%', background: color}} />)}</div>
      {allocation.map(([name,value,color]) => <div className="line" key={name}>
        <i style={{background:color}}/><span>{name}</span><span>{money(value)}</span><strong>{share(value)}</strong>
      </div>)}
    </section>
    <section><h2>The findings.</h2><Rows items={findings} /></section>
    {reports.length > 0 && <section id="dashboard">
      <h2>The investigation, visualized.</h2>
      <p>The interactive Power BI report brings revenue, profitability, costs and commercial performance into a single view.</p>
      {reports.map(report => <Dashboard key={report.slug} report={report} />)}
      {assets.includes('walkthrough.mp4') && <video controls preload="none" aria-label="Dashboard walkthrough" src={route + '/walkthrough.mp4'} />}
    </section>}
    <section>
      <h2>From transactions to decisions.</h2>
      <Rows items={steps} />
      <p className="label note">7 source datasets / 9 model tables / 8 relationships / 34 DAX measures / 15,000 orders<br />Power Query / Power BI / DAX</p>
      <details>
        <summary>Data notes and reporting conventions</summary>
        <p>The demonstration CSVs specify no currency. Figures are shown in USD without conversion. Refunds and recovered costs of goods sold follow the return date. Return rates follow the original purchase cohort.</p>
        <p>Product profitability uses gross profit. Marketing and operating expenses stay at company level.</p>
      </details>
    </section>
    <section className="spread">
      <h2>What could this reveal about your business?</h2>
      <ul>{questions.map(q => <li key={q}>{q}</li>)}</ul>
    </section>
    <section className="night">
      <h2>Know what you actually keep.</h2>
      <p>Your business has the numbers.<br />OUTLIER helps you understand them.</p>
      <a className="label inquire" href="/#contact">Let’s investigate ↗</a>
    </section>
  </article>
}
