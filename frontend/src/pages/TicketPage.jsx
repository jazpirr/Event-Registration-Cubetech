import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../api.js'
import { ConfirmModal, Modal, StatusBadge, TicketIcon, useToast } from '../ui.jsx'

function Ticket({ ticket }) {
  const hasQr = ticket.status === 'CONFIRMED' || ticket.status === 'CHECKED_IN'
  return (
    <div className="ticket">
      <div className="ticket-top">
        <h2>{ticket.eventTitle}</h2>
        <div>{ticket.dateLabel} · {ticket.timeLabel}</div>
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

function ForgotCodeModal({ onClose }) {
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
    <Modal title="Forgot your ticket code?" onClose={onClose}>
      <p className="muted" style={{ marginTop: 0 }}>
        Enter the email you registered with and we'll send all your upcoming tickets to your inbox.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="forgot-email">Email</label>
        <input id="forgot-email" type="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} required />
        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert">{error}</div>}
        <button className="block" style={{ marginTop: 20 }} disabled={sending}>
          {sending ? 'Sending...' : 'Email me my tickets'}
        </button>
      </form>
    </Modal>
  )
}

export default function TicketPage() {
  const location = useLocation()
  const [params] = useSearchParams()
  const toast = useToast()
  const justRegistered = Boolean(location.state?.ticket)
  const [ticket, setTicket] = useState(location.state?.ticket || null)
  const [contact, setContact] = useState(location.state?.contact || params.get('contact') || '')
  const [code, setCode] = useState(params.get('code') || '')
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)

  async function lookup(ticketCode, contactValue) {
    setError('')
    try {
      setTicket(await api.post('/api/tickets/lookup', { ticketCode: ticketCode.trim(), contact: contactValue.trim() }))
    } catch {
      setTicket(null)
      setError('Ticket not found. Check the code and the email or mobile number you used.')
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
    try {
      setTicket(await api.post('/api/tickets/cancel', { ticketCode: ticket.ticketCode, contact }))
      toast('Your registration was cancelled.')
    } catch (e) {
      toast(e.message, 'error')
    }
    setModal(null)
  }

  if (ticket) {
    const canCancel = ticket.status === 'CONFIRMED' || ticket.status === 'WAITLISTED'
    return (
      <div className="narrow">
        <Ticket ticket={ticket} />
        <p className="muted small" style={{ textAlign: 'center' }}>
          Save your ticket code. You can also screenshot this page.
        </p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="secondary" onClick={() => window.print()}>Print</button>
          {canCancel && <button className="danger" onClick={() => setModal('cancel')}>Cancel registration</button>}
          <button className="secondary" onClick={() => { setTicket(null); setError('') }}>Find another ticket</button>
        </div>

        {modal === 'cancel' && (
          <ConfirmModal
            title="Cancel registration?"
            message={`Your spot for ${ticket.eventTitle} will be released. This cannot be undone.`}
            confirmLabel="Yes, cancel it"
            danger
            onConfirm={cancel}
            onClose={() => setModal(null)}
          />
        )}
      </div>
    )
  }

  return (
    <div className="narrow">
      <div className="card">
        <div className="card-icon"><TicketIcon /></div>
        <h1>Find my ticket</h1>
        <p className="subtitle">Enter your ticket code and the email or mobile number you registered with.</p>
        <form onSubmit={find}>
          <label htmlFor="code">Ticket code</label>
          <input id="code" className="mono" placeholder="CDM-XXXXXXXXXX" value={code}
            onChange={(e) => setCode(e.target.value)} required />
          <label htmlFor="contact">Email or mobile number</label>
          <input id="contact" value={contact} onChange={(e) => setContact(e.target.value)} required />
          {error && <div className="alert">{error}</div>}
          <button className="block" style={{ marginTop: 20 }}>Find ticket</button>
        </form>
        <div className="divider"><span>or</span></div>
        <button className="secondary block" onClick={() => setModal('forgot')}>I forgot my ticket code</button>
      </div>

      {modal === 'forgot' && <ForgotCodeModal onClose={() => setModal(null)} />}
    </div>
  )
}
