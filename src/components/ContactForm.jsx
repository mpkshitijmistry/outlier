import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

// Configure a server route at build time. Recipient and credentials stay server-side.
const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT

async function submitInquiry(data) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15000),
  })
  return response.ok && (await response.json()).accepted === true
}

const fields = [
  { name: 'name', maxLength: 120, label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', maxLength: 254, label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'website', maxLength: 500, label: 'Business website (optional)', type: 'url', autoComplete: 'url', placeholder: 'https://' },
  { name: 'message', maxLength: 3000, label: 'Message', placeholder: 'What are you trying to figure out?' },
]

export default function ContactForm() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (!endpoint) {
      setStatus('Delivery unavailable. Your message has not been sent.')
      return
    }
    setSending(true)
    setStatus('Sending…')
    try {
      if (await submitInquiry(data)) {
        form.reset()
        setStatus('Message accepted for delivery.')
      } else {
        setStatus('Message not accepted. Your draft is still here.')
      }
    } catch {
      setStatus('Delivery unconfirmed. Your draft is still here.')
    } finally {
      setSending(false)
    }
  }

  async function copyDraft(event) {
    const data = new FormData(event.currentTarget.form)
    const draft = fields.map(({label,name}) =>
      data.get(name) && label + ': ' + data.get(name)).filter(Boolean).join('\n')
    if (!draft) {
      setStatus('Enter your details before copying a draft.')
      return
    }
    try {
      await navigator.clipboard.writeText(draft)
      setStatus('Draft copied. Nothing was sent.')
    } catch {
      setStatus('Copy unavailable. Select your text to copy it manually.')
    }
  }

  return <form className="inquiry" onSubmit={handleSubmit} onInput={() => setStatus('')}>
    {fields.map(({ name, label, ...props }) => {
      const Field = name === 'message' ? 'textarea' : 'input'
      return <label key={name}>
        <span className="label">{label}</span>
        <Field {...props} name={name} required={name !== 'website'} readOnly={sending}
          onInput={event => {
            const field = event.currentTarget
            field.setCustomValidity(field.required && field.value && !field.value.trim() ? 'Please enter text.' : '')
          }} />
      </label>
    })}
    <div className="inquiry-actions">
      <button type="submit" disabled={sending}>Let's talk. <ArrowUpRight aria-hidden="true" /></button>
      {!endpoint && <button type="button" onClick={copyDraft}>Copy draft</button>}
    </div>
    <div hidden aria-hidden="true"><input type="text" name="companyFax" tabIndex={-1} autoComplete="off" /></div>
    <p role="status">{status || (!endpoint && 'Email delivery is unavailable. You can copy your draft.')}</p>
  </form>
}
