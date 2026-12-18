import { useState } from 'react'

const fields = [
  { key: 'sessions', label: 'Monthly website sessions', max: 1000000, step: 1, initial: 50000 },
  { key: 'order', label: 'Average order value (USD)', max: 10000, step: .01, initial: 65 },
  { key: 'baseline', label: 'Baseline conversion rate (%)', max: 100, step: .01, initial: 2 },
  { key: 'target', label: 'Target conversion rate (%)', max: 100, step: .01, initial: 3 },
]
const defaults = Object.fromEntries(fields.map(field => [field.key, String(field.initial)]))
// Keep fine control near the defaults. Typing a larger value extends that slider.
const ranges = { sessions: 200000, order: 250, baseline: 10, target: 10 }
const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', minimumFractionDigits:0, maximumFractionDigits:2})
const percent = new Intl.NumberFormat('en-US', {style:'percent', maximumFractionDigits:2, signDisplay:'exceptZero'})

function valid({ max, step }, value) {
  const number = Number(value)
  return value !== '' && number >= 0 && number <= max &&
    number === Number(number.toFixed(step === 1 ? 0 : 2))
}

function Results({ values }) {
  const { sessions, order, baseline, target } = values
  const base = sessions * (baseline/100) * order
  const projected = sessions * (target/100) * order
  const difference = projected - base
  const peak = Math.max(base, projected, 1e-8)
  return <>
    <span className="label">Monthly revenue difference / USD</span>
    <strong className="delta" key={difference}>{difference > 0 ? '+' : ''}{money.format(difference)}</strong>
    <span>{base > 0 ? percent.format(difference/base)+' vs baseline' : 'Percentage change unavailable at a zero baseline.'}</span>
    {[['Baseline revenue',base],['Projected revenue',projected]].map(([name,amount]) =>
      <div className="comparison" key={name}>
        <span>{name}</span><b>{money.format(amount)}</b>
        <div><i style={{width: amount/peak*100+'%'}} /></div>
      </div>)}
  </>
}

export default function Experiment() {
  const [values, setValues] = useState(defaults)
  const [limits, setLimits] = useState(ranges)
  const complete = fields.every(field => valid(field,values[field.key]))
  return <section className="experiment" aria-labelledby="experiment-title">
    <div className="reveal">
      <div className="label">OUTLIER. / Experiment 001</div>
      <h3 id="experiment-title">Small changes. <em>Bigger outcomes.</em></h3>
      <p>Change the numbers. See the difference.</p>
    </div>
    <div className="simulation">
      <div>
        {fields.map(field => {
          const {key,label,max,step} = field
          const value = values[key]
          function update(event) {
            const next = event.target.value
            setValues({...values, [key]:next})
            if (event.target.type === 'number' && valid(field,next)) {
              setLimits({...limits, [key]:Math.max(ranges[key], Number(next))})
            }
          }
          const invalid = !valid(field,value)
          return <div className="parameter" key={key}>
            <label htmlFor={key}>{label}</label>
            <input id={key} type="number" min="0" max={max} step={step} value={value} required
              inputMode={step===1 ? 'numeric' : 'decimal'} onChange={update}
              aria-invalid={invalid} aria-describedby={invalid ? key+'-error' : undefined} />
            <div className="slider" style={{ '--progress': (invalid ? 0 : 100*value/limits[key])+'%' }}>
              <input type="range" aria-label={label+' slider'} min="0" max={limits[key]} step={step}
              value={invalid ? 0 : value} onChange={update} />
            </div>
            {invalid && <small id={key+'-error'}>Enter {step===1 ? 'a whole number' : 'a number with up to two decimal places'} from 0 to {max.toLocaleString('en-US')}.</small>}
          </div>
        })}
        <button type="button" onClick={() => {
          setValues(defaults)
          setLimits(ranges)
        }}>Reset values</button>
      </div>
      <div className="results" role="status" aria-atomic="true">
        {complete ? <Results values={values} /> : <p>Complete the highlighted inputs to compare monthly revenue.</p>}
      </div>
    </div>
    <div className="assumptions">
      <span className="label">Illustrative model / Not a forecast</span>
      <details>
        <summary className="label">Model assumptions</summary>
        <p>Monthly revenue equals sessions × conversion rate × average order value, assuming one order per converting session. Traffic and average order value stay constant across scenarios. The model excludes changes in costs, customer behaviour and marketing expenditure.</p>
      </details>
    </div>
  </section>
}
