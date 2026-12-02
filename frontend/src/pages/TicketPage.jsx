import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../api.js'
import { StatusBadge } from '../ui.jsx'

function Ticket({ ticket }) {
  const hasQr = ticket.status === 'CONFIRMED' || ticket.status === 'CHECKED_IN'
  return (
    <div className="ticket">
      <div className="ticket-top">
        <h2>{ticket.eventTitle}</h2>
        <div>{ticket.dateLabel}</div>
        <div>{ticket.timeLabel}</div>
        <div>{ticket.venue}</div>
      </div>
      <div className="ticket-body">
        <div className="ticket-name">{ticket.attendeeName}</div>
        <div style={{ margin: '6px 0' }}><StatusBadge status={ticket.status} /></div>

        {hasQr && (
          <div className="qr">
            <QRCodeSVG value={ticket.ticketCode} size={220} />
          </div>
        )}

        <div className="code">{ticket.ticketCode}</div>

        {ticket.status === 'CONFIRMED' && <div className="alert success">Show this QR code at the door.</div>}
        {ticket.status === 'CHECKED_IN' && <div className="alert success">Checked in at {ticket.checkedInAtLabel}</div>}
        {ticket.status === 'WAITLISTED' && (
          <div className="alert warning">
            You are #{ticket.waitlistPosition} on the waitlist. This is not a confirmed ticket yet.
          </div>
        )}
        {ticket.status === 'CANCELLED' && <div className="alert">This registration was cancelled.</div>}
      </div>
    </div>
  )
}

function ForgotCode() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    setSending(true)
    try {
      const res = await api.post('/api/tickets/email', { email: email.trim() })
      setMessage(res.message)
    } catch (err) {
      setError(err.fieldErrors?.email || err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="card narrow">
      <h2>Forgot your ticket code?</h2>
      <p className="subtitle">Enter the email you registered with and we'll send your tickets to your inbox.</p>
      <form onSubmit={submit}>
        <label htmlFor="forgot-email">Email</label>
        <input id="forgot-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert">{error}</div>}
        <button className="secondary block" style={{ marginTop: 18 }} disabled={sending}>
          {sending ? 'Sending...' : 'Email me my tickets'}
        </button>
      </form>
    </div>
  )
}

export default function TicketPage() {
  const location = useLocation()
  const [params] = useSearchParams()
  const justRegistered = Boolean(location.state?.ticket)
  const [ticket, setTicket] = useState(location.state?.ticket || null)
  const [contact, setContact] = useState(location.state?.contact || params.get('contact') || '')
  const [code, setCode] = useState(params.get('code') || '')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(
    justRegistered ? `We also emailed this ticket to ${location.state.contact}.` : ''
  )

  async function lookup(ticketCode, contactValue) {
    setError('')
    setNotice('')
    try {
      setTicket(await api.post('/api/tickets/lookup', { ticketCode: ticketCode.trim(), contact: contactValue.trim() }))
    } catch {
      setTicket(null)
      setError('Ticket not found.')
    }
  }

  useEffect(() => {
    if (!justRegistered && params.get('code') && params.get('contact')) {
      lookup(params.get('code'), params.get('contact'))
    }
  }, [])

  function find(e) {
    e.preventDefault()
    lookup(code, contact)
  }

  async function cancel() {
    if (!window.confirm('Cancel this registration? This cannot be undone.')) return
    try {
      setTicket(await api.post('/api/tickets/cancel', { ticketCode: ticket.ticketCode, contact }))
      setNotice('Your registration was cancelled.')
    } catch (e) {
      setError(e.message)
    }
  }

  if (ticket) {
    const canCancel = ticket.status === 'CONFIRMED' || ticket.status === 'WAITLISTED'
    return (
      <div className="narrow">
        {notice && <div className="alert success">{notice}</div>}
        {error && <div className="alert">{error}</div>}
        <Ticket ticket={ticket} />
        <p className="muted" style={{ textAlign: 'center' }}>
          Save your ticket code. If you lose it, use "Forgot your ticket code?" on the Find my ticket page.
        </p>
        <div className="row" style={{ justifyContent: 'center' }}>
          {canCancel && <button className="danger" onClick={cancel}>Cancel registration</button>}
          <button className="secondary" onClick={() => { setTicket(null); setNotice(''); setError('') }}>
            Find another ticket
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="card narrow">
        <h1>Find my ticket</h1>
        <p className="subtitle">Enter your ticket code and the email or mobile number you registered with.</p>
        <form onSubmit={find}>
          <label htmlFor="code">Ticket code</label>
          <input id="code" className="mono" placeholder="CDM-XXXXXXXXXX" value={code}
            onChange={(e) => setCode(e.target.value)} required />
          <label htmlFor="contact">Email or mobile number</label>
          <input id="contact" value={contact} onChange={(e) => setContact(e.target.value)} required />
          {error && <div className="alert">{error}</div>}
          <button className="block" style={{ marginTop: 18 }}>Find ticket</button>
        </form>
      </div>
      <ForgotCode />
    </>
  )
}
