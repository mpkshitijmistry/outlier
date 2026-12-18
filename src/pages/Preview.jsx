import Study from '../sections/Study'
import '../styles/preview.css'

const palette = ['Paper', 'Forest', 'Acid Lime', 'Ink']

export default function Preview() {
  return <main className="container">
    <header>
      <strong><i aria-hidden="true" />OUTLIER.</strong>
      <span className="label">Design system preview / 01</span>
    </header>
    <Study />
    <section className="palette grid" aria-label="Core colours">
      {palette.map(name => {
        const token = '--' + name.toLowerCase().replace(' ', '-')
        return <div key={name}>
          <div className="chip" style={{ backgroundColor: 'var(' + token + ')' }} />
          <div className="caption">{name}<span className="label">{codes[name]}</span></div>
        </div>
      })}
    </section>
  </main>
}

const codes = { Paper: '#F0EFE6', Forest: '#172B20', 'Acid Lime': '#DBFE54', Ink: '#101010' }
