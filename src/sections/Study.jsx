import { useState } from 'react'
import { ChartSpline, ChartColumn } from 'lucide-react'
import Chart from '../components/Chart'

export default function Study() {
  const [bars, setBars] = useState(false)
  return <section className="study grid">
    <div>
      <h1>Behind every<br />number is<br /><em>a story.</em></h1>
      <p>Making sense of complexity. Finding opportunities hidden in business data.</p>
      <div className="controls" role="group" aria-label="Chart style">
        <button aria-pressed={!bars} onClick={() => setBars(false)}><ChartSpline />Line chart</button>
        <button aria-pressed={bars} onClick={() => setBars(true)}><ChartColumn />Bar chart</button>
      </div>
    </div>
    <Chart bars={bars} />
  </section>
}
