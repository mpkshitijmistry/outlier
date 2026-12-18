import { demand } from '../data/demand'

const x = i => 20 + i * 40
const y = value => 300 - value * 3

export default function Chart({ bars }) {
  return <figure>
    <figcaption className="label">Fig. 01 <span>Illustrative data</span></figcaption>
    <h2>Demand index</h2>
    <svg viewBox="-25 -12 515 350" role="img"
      aria-label={`Monthly demand index from January to December: ${demand.join(', ')}`}>
      {[0, 25, 50, 75, 100].map(value =>
        <g key={value} transform={`translate(0 ${y(value)})`}>
          <text x="-4" y="5" textAnchor="end">{value}</text>
          <path d="M10 0H480" stroke="currentColor" opacity=".25" />
        </g>)}
      {demand.map((value, i) => <g key={i}>
        <text x={x(i)} y="330" textAnchor="middle">{String(i+1).padStart(2,'0')}</text>
        {bars && <rect x={x(i)-12} y={y(value)} width="24" height={300-y(value)} />}
      </g>)}
      {!bars && <>
        {Array.from({length: 36}, (_, row) =>
          <polyline key={row} fill="none" stroke="var(--series)"
            strokeWidth={row ? 1 : 3} opacity={1 - row / 39}
            points={demand.map((v,i) => [x(i), y(v * (1-row/36))].join(',')).join(' ')} />)}
        {demand.map((v,i) => <circle key={i} cx={x(i)} cy={y(v)} r="5" stroke="var(--forest)" />)}
      </>}
    </svg>
  </figure>
}
