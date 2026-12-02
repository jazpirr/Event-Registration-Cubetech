import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api, cachedEvents } from '../api.js'
import { Modal, Spots, photo, shortDate } from '../ui.jsx'

const emptyForm = { fullName: '', email: '', mobile: '' }

function validate(form) {
  const errors = {}
  if (!form.fullName.trim()) errors.fullName = 'Full name is required.'
  if (!form.email.trim()) errors.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = 'Enter a valid email address, e.g. juan@example.com.'
  if (!form.mobile.trim()) errors.mobile = 'Mobile number is required.'
  else if (!/^09\d{9}$/.test(form.mobile.trim())) errors.mobile = 'Enter an 11-digit mobile number starting with 09, e.g. 09171234567.'
  return errors
}

function RegisterModal({ event, waitlist, onClose, onFull }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [ticket, setTicket] = useState(null)

  function update(field, value) {
    setForm({ ...form, [field]: value })
  }

  async function submit(e) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    setMessage('')
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      setTicket(await api.post(`/api/events/${event.id}/register`, {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        joinWaitlist: waitlist,
      }))
    } catch (err) {
      setErrors(err.fieldErrors || {})
      setMessage(err.message)
      if (err.code === 'EVENT_FULL') onFull()
    } finally {
      setSaving(false)
    }
  }

  function viewTicket() {
    navigate('/ticket', { state: { ticket, contact: form.email.trim() } })
  }

  if (ticket) {
    const waitlisted = ticket.status === 'WAITLISTED'
    return (
      <Modal title={waitlisted ? "You're on the waitlist" : "You're registered!"} onClose={onClose} footer={
        <>
          <button className="secondary" onClick={onClose}>Done</button>
          <button onClick={viewTicket}>View my ticket</button>
        </>
      }>
        <div className="success-box">
          <div className={waitlisted ? 'success-icon yellow' : 'success-icon'}>{waitlisted ? '!' : '✓'}</div>
          {waitlisted ? (
            <p>You are <strong>#{ticket.waitlistPosition}</strong> on the waitlist for {event.title}. We'll email you if a spot opens.</p>
          ) : (
            <>
              <p>See you at <strong>{event.title}</strong>, {ticket.attendeeName.split(' ')[0]}!</p>
              <div className="qr"><QRCodeSVG value={ticket.ticketCode} size={180} /></div>
            </>
          )}
          <div className="code">{ticket.ticketCode}</div>
          <p className="muted small">We also sent this to {form.email.trim()}.</p>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title={waitlist ? 'Join the waitlist' : 'Register'} onClose={onClose}>
      <p className="muted" style={{ marginTop: 0 }}>
        {waitlist
          ? 'This event is full. Join the waitlist and staff can confirm you when a spot opens.'
          : `${event.title} · ${event.dateLabel}`}
      </p>
      <form onSubmit={submit} noValidate>
        <label htmlFor="fullName">Full name</label>
        <input id="fullName" autoComplete="name" autoFocus value={form.fullName} className={errors.fullName ? 'invalid' : ''}
          onChange={(e) => update('fullName', e.target.value)} />
        {errors.fullName && <div className="field-error">{errors.fullName}</div>}

        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={form.email} className={errors.email ? 'invalid' : ''}
          onChange={(e) => update('email', e.target.value)} />
        {errors.email && <div className="field-error">{errors.email}</div>}

        <label htmlFor="mobile">Mobile number</label>
        <input id="mobile" inputMode="numeric" autoComplete="tel" placeholder="09171234567" value={form.mobile}
          className={errors.mobile ? 'invalid' : ''} onChange={(e) => update('mobile', e.target.value)} />
        {errors.mobile && <div className="field-error">{errors.mobile}</div>}

        {message && <div className="alert">{message}</div>}

        <button className="block" style={{ marginTop: 20 }} disabled={saving}>
          {saving ? 'Please wait...' : waitlist ? 'Join waitlist' : 'Confirm registration'}
        </button>
      </form>
    </Modal>
  )
}

export default function EventDetails() {
  const { id } = useParams()
  const [event, setEvent] = useState(() => cachedEvents()?.find((e) => String(e.id) === id) || null)
  const [loadError, setLoadError] = useState('')
  const [modal, setModal] = useState(null)

  function load() {
    api.get(`/api/events/${id}`).then(setEvent).catch((e) => setLoadError(e.message))
  }

  useEffect(load, [id])

  if (loadError) return <div className="alert">{loadError}</div>
  if (!event) return <p className="muted">Loading...</p>

  function close() {
    setModal(null)
    load()
  }

  return (
    <>
      <Link to="/events" className="back"><span className="back-arrow">←</span>All events</Link>

      <div className="event-banner" style={{ backgroundImage: `url(${photo(event.id)})` }}>
        <div className="eyebrow">
          {shortDate(event.startsAt)}
          {event.ended && ' · Ended'}
          {!event.ended && event.full && ' · Full'}
          {!event.ended && !event.full && event.registrationOpen && ' · Open for registration'}
        </div>
        <h1>{event.title}</h1>
        <p>{event.dateLabel} · {event.timeLabel} · {event.venue}</p>
      </div>

      <div className="details-grid">
        <div className="card">
          <h2>About this event</h2>
          <p className="description">{event.description || 'No description yet.'}</p>
          <ul className="info-list">
            <li><span className="label">Date</span><span>{event.dateLabel}</span></li>
            <li><span className="label">Time</span><span>{event.timeLabel}</span></li>
            <li><span className="label">Venue</span><span>{event.venue}</span></li>
          </ul>
        </div>

        <div className="card sticky booking">
          <div className="price">Free</div>
          <Spots event={event} />
          {event.registrationOpen && !event.full && (
            <button className="block large" style={{ marginTop: 16 }} onClick={() => setModal('register')}>Register now</button>
          )}
          {event.registrationOpen && event.full && (
            <>
              <button className="block large" style={{ marginTop: 16 }} disabled>Event is full</button>
              <button className="secondary block" style={{ marginTop: 8 }} onClick={() => setModal('waitlist')}>Join the waitlist</button>
            </>
          )}
          {!event.registrationOpen && (
            <div className="alert warning">{event.ended ? 'This event has ended.' : 'Registration for this event is closed.'}</div>
          )}
          <p className="muted small" style={{ marginBottom: 0 }}>No account needed. Your QR ticket is emailed to you.</p>
        </div>
      </div>

      {modal && (
        <RegisterModal event={event} waitlist={modal === 'waitlist'} onClose={close} onFull={load} />
      )}
    </>
  )
}
