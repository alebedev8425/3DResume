import { useState, type FormEvent } from 'react'
import { contact, introduction } from '../content'

type SubmissionStatus = 'idle' | 'sending' | 'sent' | 'failed' | 'required'

const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
const emailHref = `mailto:${contact.email}`

export function ContactForm() {
  const [status, setStatus] = useState<SubmissionStatus>('idle')
  const sending = status === 'sending'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!accessKey || sending) return

    const form = event.currentTarget
    const fields = new FormData(form)
    const name = String(fields.get('name') ?? '').trim()
    const email = String(fields.get('email') ?? '').trim()
    const message = String(fields.get('message') ?? '').trim()

    if (!name || !message) {
      setStatus('required')
      return
    }

    setStatus('sending')

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          access_key: accessKey,
          subject: `New portfolio message for ${introduction.name}`,
          name,
          email,
          message,
        }),
      })
      const result = await response.json() as { success?: boolean } | null

      if (!response.ok || result?.success !== true) {
        setStatus('failed')
        return
      }

      form.reset()
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section className="resume-section" id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Get in touch</h2>
      {accessKey ? (
        <form className="contact-form" method="post" onSubmit={handleSubmit}>
          <div className="contact-fields">
            <label>
              Name
              <input name="name" autoComplete="name" maxLength={120} required readOnly={sending} />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                readOnly={sending}
              />
            </label>
            <label className="message-field">
              Message
              <textarea name="message" rows={5} maxLength={5000} required readOnly={sending} />
            </label>
          </div>
          <button type="submit" disabled={sending}>
            {sending ? 'Sending…' : 'Send message'}
          </button>
          <div className="contact-status" role="status">
            {sending && <span className="visually-hidden">Sending message.</span>}
            {status === 'sent' && contact.successMessage}
            {status === 'required' && 'Enter your name and a message, then try again.'}
            {status === 'failed' && (
              <>
                {contact.failureMessage}{' '}
                <a className="text-link" href={emailHref}>Open email</a>
              </>
            )}
          </div>
        </form>
      ) : (
        <p className="contact-status">
          <a className="text-link" href={emailHref}>Email me directly</a>
        </p>
      )}
    </section>
  )
}
