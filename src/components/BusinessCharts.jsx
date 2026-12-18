import { months, cohorts, sessions } from '../data/capabilities'

function Revenue({ report = false }) {
  const current = months.at(-1)
  const previous = months.at(-2)
  const change = (current.revenue / previous.revenue - 1) * 100
  const series = report ? 'revenue' : 'profit'
  const line = months.map((m,i) => [50+i*100, 200-m[series]*2])
  return <>
    {report ? <div className="metrics">
      <span>{current.month} revenue<b>${current.revenue}k</b></span>
      <span>vs {previous.month}<b>{change > 0 && '+'}{change.toFixed(1)}%</b></span>
      <span>Profit margin<b>{(100*current.profit/current.revenue).toFixed(1)}%</b></span>
    </div> : <div className="legend">
      <span>▮ Revenue</span><span>— Profit</span><span>USD × 1,000</span>
    </div>}
    <svg aria-hidden="true" viewBox="0 0 600 200" preserveAspectRatio="none">
      {[0,50,100,150,200].map(y => <path key={y} d={`M0 ${y}h600`} stroke="currentColor" opacity=".24" />)}
      {!report && months.map(({ month, revenue }, i) =>
        <rect key={month} x={i*100+24} width="52" y={200-revenue*2} height={revenue*2} fill="currentColor" opacity=".68" />)}
      <polyline points={line.join(' ')} stroke="var(--forest)" strokeWidth="5" vectorEffect="non-scaling-stroke" fill="none" />
      <polyline points={line.join(' ')} stroke="var(--acid-lime)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
      {line.map(([x,y]) => <circle key={x} cx={x} cy={y} r="5" stroke="var(--forest)" fill="var(--acid-lime)" />)}
    </svg>
    <div className="values">{months.map(m => <div key={m.month}>
      {m.month}
      {!report && <span><span className="sr">Revenue </span>{m.revenue}</span>}
      <b><span className="sr">{series} </span>{report ? '$'+m.revenue+'k' : m.profit}</b>
    </div>)}</div>
    {report && <p>Monthly revenue in USD. {current.month} profit was ${current.profit}k after ${current.cost}k in costs.</p>}
  </>
}

function Retention() {
  return <>
    <table>
      <thead><tr><th scope="col">Cohort</th>{cohorts[0].slice(1).map((_,i) =>
        <th scope="col" key={i}>M{i}</th>)}</tr></thead>
      <tbody>{cohorts.map(([month,...counts]) =>
        <tr key={month}><th scope="row">{month}</th>
          {counts.map((count,i) => {
            const percent = Math.round(count/counts[0]*100)
            return <td key={i} style={{ '--level': percent+'%' }}>{percent}%</td>
          })}
        </tr>)}</tbody>
    </table>
    <p>Each row follows buyers from their first purchase month (M0). Later columns show the share who bought again that month. Brighter cells mean higher retention.</p>
  </>
}

function Funnel() {
  return <>
    <div className="legend"><span>Stage</span><span>Sessions / % of total</span></div>
    {sessions.map(([name,count]) => {
      const percent = count/sessions[0][1]*100
      return <div className="stage" key={name}>
        <span>{name}</span>{count.toLocaleString('en-US')} / {percent.toFixed(0)}%
        <i style={{ width: percent+'%' }} />
      </div>
    })}
    <p>Each percentage shows the share of all website sessions that reached that stage.</p>
  </>
}

export default function BusinessCharts({ index }) {
  return <figure className="business-chart">
    <figcaption className="label">Illustrative data / Not client results</figcaption>
    <div className="plot">
      {index === 0 && <Revenue />}
      {index === 1 && <Retention />}
      {index === 2 && <Funnel />}
      {index === 3 && <Revenue report />}
    </div>
  </figure>
}
