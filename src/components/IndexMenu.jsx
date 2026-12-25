import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight } from 'lucide-react'
import '../styles/index-menu.css'

const chapters = ['Introduction', 'Capabilities', 'Investigations', 'Contact']

export default function IndexMenu({ home = '' }) {
  const dialog = useRef(null)
  const trigger = useRef(null)
  const returnPosition = useRef(null)
  const [open, setOpen] = useState(false)

  return <>
    <button ref={trigger} type="button" className="index-trigger" aria-haspopup="dialog"
      aria-expanded={open} aria-controls="index-menu"
      onClick={() => {
        returnPosition.current = window.scrollY
        dialog.current.showModal()
        setOpen(true)
      }}>INDEX <span>[+]</span></button>
    {createPortal(
      <dialog id="index-menu" ref={dialog} aria-label="Site index"
        onClose={() => {
          if (dialog.current.open) return
          setOpen(false)
          if (returnPosition.current !== null) {
            trigger.current.focus({ preventScroll: true })
            window.scrollTo(0, returnPosition.current)
          }
        }}
        onClick={event => {
          if (event.target === dialog.current) dialog.current.close()
        }}>
        <nav aria-label="Chapters">
          <div className="index-top label">
            OUTLIER. / Index
            <button type="button" onClick={() => dialog.current.close()}>Close [−]</button>
          </div>
          {chapters.map((name, index) =>
            <a key={name} href={home+'#'+name.toLowerCase()}
              onClick={() => {
                returnPosition.current = null
                dialog.current.close()
              }}>
              <span className="label">0{index+1} /</span>
              <span>{name}</span>
              <ArrowUpRight aria-hidden="true" />
            </a>)}
        </nav>
      </dialog>, document.body)}
  </>
}
