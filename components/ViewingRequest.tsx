'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Turnstile, { TURNSTILE_SITE_KEY } from './Turnstile'
import { trackEvent } from '@/lib/track'

type CallbackForm = { name: string; phone: string; website: string }

export default function ViewingRequest({ whatsapp, phoneHref }: { whatsapp?: string; phoneHref?: string }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<CallbackForm>({ name: '', phone: '', website: '' })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const [token, setToken] = useState('')
  const [resetKey, setResetKey] = useState(0)
  const [gaveUp, setGaveUp] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); return }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button, input, a[href], iframe')).filter(el => !el.hasAttribute('disabled') && el.tabIndex >= 0)
      if (!focusable.length) return
      const first = focusable[0], last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      triggerRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open || !TURNSTILE_SITE_KEY || token) { setGaveUp(false); return }
    const timer = setTimeout(() => setGaveUp(true), 8000)
    return () => clearTimeout(timer)
  }, [open, token, resetKey])

  const checking = open && !!TURNSTILE_SITE_KEY && !token && !gaveUp

  function openDialog() {
    setForm({ name: '', phone: '', website: '' })
    setMessage('')
    setSent(false)
    setToken('')
    setGaveUp(false)
    setResetKey(key => key + 1)
    setOpen(true)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/viewing-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'callback', name: form.name, phone: form.phone, website: form.website, turnstileToken: token }),
      })
      const payload = await response.json().catch(() => ({}))
      if (response.ok) {
        setSent(true)
        trackEvent('enquiry_sent', { kind: 'callback' })
      } else setMessage(payload.error || 'We could not send your request. Please try again, or call or WhatsApp us.')
    } catch {
      setMessage('We could not send your request. Please check your connection and try again.')
    } finally {
      setBusy(false)
      setResetKey(key => key + 1)
    }
  }

  return <>
    <button ref={triggerRef} type="button" className="ch-callback-trigger" onClick={openDialog}>Call me back</button>
    {open && <div className="ch-callback-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false) }}>
      <section className="ch-callback-dialog" role="dialog" aria-modal="true" aria-labelledby="ch-callback-title" aria-describedby="ch-callback-description" ref={dialogRef}>
        <button ref={closeRef} className="ch-callback-close" type="button" aria-label="Close call-back form" onClick={() => setOpen(false)}>×</button>
        <p className="ch-kicker">A QUICK CALL</p>
        <h2 id="ch-callback-title">Would you like us to call?</h2>
        <p id="ch-callback-description">Leave your name and mobile number. Our team will get in touch.</p>
        {sent ? <div className="ch-callback-success" role="status">
          <b>Thank you, {form.name.trim().split(/\s+/)[0]}.</b>
          <p>We have received your request and will call you soon.</p>
        </div> : <form className="ch-callback-form" onSubmit={submit}>
          <label>Your name
            <input value={form.name} onChange={event => { setForm(current => ({ ...current, name: event.target.value })); setMessage('') }} autoComplete="name" required minLength={2} maxLength={80} />
          </label>
          <label>Mobile number
            <input value={form.phone} onChange={event => { setForm(current => ({ ...current, phone: event.target.value })); setMessage('') }} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" required maxLength={20} />
          </label>
          <div className="ch-callback-hp" aria-hidden="true"><label>Leave this empty<input value={form.website} onChange={event => setForm(current => ({ ...current, website: event.target.value }))} tabIndex={-1} autoComplete="off" /></label></div>
          <Turnstile onToken={setToken} resetKey={resetKey} />
          <button className="ch-button" type="submit" disabled={busy || checking}>{busy ? 'Sending…' : checking ? 'Checking…' : 'Request a call'}</button>
          <small>We use your number only to arrange your call.</small>
          <p className="ch-callback-message" role="alert">{message}</p>
        </form>}
        {sent && (phoneHref || whatsapp) && <p className="ch-callback-alt">Need us sooner? {phoneHref && <a href={phoneHref}>Call us</a>}{phoneHref && whatsapp && ' or '}{whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp us</a>}.</p>}
      </section>
    </div>}
  </>
}
