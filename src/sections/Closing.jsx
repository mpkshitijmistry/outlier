import { useEffect, useRef } from 'react'
import { ArrowUp, ArrowUpRight, GitBranch, Mail } from 'lucide-react'
import { professionalLinks } from '../data/professionalLinks'
import ContactForm from '../components/ContactForm'
import '../styles/closing.css'

export default function Closing() {
  const headline = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('introduced')
        observer.disconnect()
      }
    })
    observer.observe(headline.current)
    return () => observer.disconnect()
  }, [])
  return <>
    <section className="behind" aria-labelledby="behind-title">
      <div className="closing-width">
        <div className="label">004 / Behind OUTLIER</div>
        <h2 ref={headline} id="behind-title"><span>Curiosity.</span> <span>Logic.</span> <em>Clarity.</em></h2>
        <div className="byline">
          <div><strong>Kshitij Mistry</strong><div className="label">Behind OUTLIER.</div></div>
          <p>I help businesses understand their numbers, find what's missing and figure out what to do next.</p>
        </div>
      </div>
    </section>
    <div className="closing">
      <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="closing-width">
        <div>
          <div className="label">005 / The next move</div>
          <h2 id="contact-title">What's your <em>question?</em></h2>
          <p>Tell me what's happening in your business.</p>
        </div>
        <ContactForm />
      </section>
      <nav className="elsewhere closing-width" aria-labelledby="elsewhere-title">
        <h2 id="elsewhere-title" className="label">Elsewhere on the internet</h2>
        <div>
          <a href={professionalLinks.email}>
            <span className="label">01 /</span>
            <Mail size={19} aria-hidden="true" />
            <span>Email</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
          <a href={professionalLinks.github} target="_blank" rel="noopener noreferrer">
            <span className="label">02 /</span>
            <GitBranch size={19} aria-hidden="true" />
            <span>GitHub</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </nav>
      <footer className="closing-width">
        <div className="credits label">
          <span>© {new Date().getFullYear()} OUTLIER.</span>
          <a href="#introduction">Back to top <ArrowUp size={16} aria-hidden="true" /></a>
        </div>
        <svg viewBox="0 0 3730 960" aria-hidden="true">
          <text x="-24" y="836">{[...'OUTLIER.'].map(letter =>
            <tspan key={letter}>{letter}</tspan>)}</text>
        </svg>
      </footer>
    </div>
  </>
}
