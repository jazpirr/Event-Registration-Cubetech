import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../api.js'

function Ticket({ ticket }) {
  return (
    <div className="card ticket">
      <h2>{ticket.eventTitle}</h2>
      <div>{ticket.dateLabel}</div>
      <div>{ticket.timeLabel}</div>
      <div className="muted">{ticket.venue}</div>
      <p style={{ fontSize: '1.2rem', marginBottom: 0 }}><strong>{ticket.attendeeName}</strong></p>

      {(ticket.status === 'CONFIRMED' || ticket.status === 'CHECKED_IN') && (
        <div className="qr">
          <QRCodeSVG value={ticket.ticketCode} size={220} />
        </div>
      )}

      <div className="code">{ticket.ticketCode}</div>

      {ticket.status === 'CONFIRMED' && <div className="alert success">Confirmed. Show this QR code at the door.</div>}
      {ticket.status === 'CHECKED_IN' && <div className="alert success">Checked in at {ticket.checkedInAtLabel}</div>}
      {ticket.status === 'WAITLISTED' && (
        <div className="alert">You are #{ticket.waitlistPosition} on the waitlist. This is not a confirmed ticket yet.</div>
      )}
      {ticket.status === 'CANCELLED' && <div className="alert">This registration was cancelled.</div>}
    </div>
  )
}

export default function TicketPage() {
  const location = useLocation()
  const [ticket, setTicket] = useState(location.state?.ticket || null)
  const [contact, setContact] = useState(location.state?.contact || '')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function find(e) {
    e.preventDefault()
    setError('')
    setNotice('')
    try {
      setTicket(await api.post('/api/tickets/lookup', { ticketCode: code.trim(), contact: contact.trim() }))
    } catch {
      setTicket(null)
      setError('Ticket not found.')
    }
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
      <>
        {notice && <div className="alert success">{notice}</div>}
        {error && <div className="alert">{error}</div>}
        <Ticket ticket={ticket} />
        <div className="row" style={{ justifyContent: 'center' }}>
          {canCancel && <button className="danger" onClick={cancel}>Cancel registration</button>}
          <button className="secondary" onClick={() => { setTicket(null); setNotice(''); setError('') }}>
            Find another ticket
          </button>
        </div>
      </>
    )
  }

  return (
    <div className="card" style={{ maxWidth: 420, margin: '0 auto' }}>
      <h1>Find my ticket</h1>
      <form onSubmit={find}>
        <label htmlFor="code">Ticket code</label>
        <input id="code" placeholder="CDM-XXXXXXXXXX" value={code} onChange={(e) => setCode(e.target.value)} required />
        <label htmlFor="contact">Email or mobile number</label>
        <input id="contact" value={contact} onChange={(e) => setContact(e.target.value)} required />
        {error && <div className="alert">{error}</div>}
        <button style={{ marginTop: 16 }}>Find ticket</button>
      </form>
    </div>
  )
}
