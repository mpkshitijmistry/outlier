import { investigations } from '../data/investigations'
import Investigation from '../components/Investigation'
import Experiment from '../components/Experiment'
import '../styles/investigations.css'

export default function Investigations() {
  return <>
    <div className="histogram" aria-hidden="true">
      {[20,26,24,32,44,39,48,62,58,70,84,96,77,69,60,44,51,36,24,28,19,12,8,5].map((height,i) =>
        <i key={i} style={{height:height+'%'}} />)}
    </div>
    <section id="investigations" tabIndex={-1} aria-labelledby="proof">
      <div className="edition">
        <div className="folio label"><span>003 / Selected investigations</span><span>The evidence.</span></div>
        <div className="proof">
          <h2 id="proof">
            <span className="reveal">Proof</span>{' '}
            <span className="reveal">over</span>{' '}
            <em className="reveal">promises.</em>
          </h2>
          <p>Real questions. Data-driven answers.</p>
        </div>
        {investigations.map(study => <Investigation key={study.id} study={study} />)}
        <Experiment />
      </div>
    </section>
  </>
}
