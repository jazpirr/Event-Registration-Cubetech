import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { Spots } from '../ui.jsx'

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

export default function EventDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get(`/api/events/${id}`).then(setEvent).catch((e) => setLoadError(e.message))
  }, [id])

  function update(field, value) {
    setForm({ ...form, [field]: value })
  }

  async function submit(joinWaitlist) {
    const found = validate(form)
    setErrors(found)
    setMessage('')
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      const ticket = await api.post(`/api/events/${id}/register`, {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        joinWaitlist,
      })
      navigate('/ticket', { state: { ticket, contact: form.email.trim() } })
    } catch (e) {
      setErrors(e.fieldErrors || {})
      setMessage(e.message)
      if (e.code === 'EVENT_FULL') {
        api.get(`/api/events/${id}`).then(setEvent)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loadError) return <div className="alert">{loadError}</div>
  if (!event) return <p className="muted">Loading...</p>

  const canRegister = event.registrationOpen && !event.full
  const canWaitlist = event.registrationOpen && event.full

  return (
    <>
      <p><Link to="/">← All events</Link></p>
      <div className="details-grid">
        <div className="card">
          <div className="row spread">
            <h1>{event.title}</h1>
            {event.ended && <span className="badge red">Ended</span>}
            {!event.ended && event.full && <span className="badge red">Full</span>}
          </div>
          <ul className="info-list">
            <li><span className="label">Date</span><span>{event.dateLabel}</span></li>
            <li><span className="label">Time</span><span>{event.timeLabel}</span></li>
            <li><span className="label">Venue</span><span>{event.venue}</span></li>
          </ul>
          {event.description && <p>{event.description}</p>}
          <Spots event={event} />
        </div>

        {event.registrationOpen && (
          <div className="card">
            <h2>{event.full ? 'Join the waitlist' : 'Register'}</h2>
            <p className="muted" style={{ marginTop: 0 }}>
              {event.full
                ? 'This event is full. Join the waitlist and staff can confirm you when a spot opens.'
                : 'Free entry. You will get a QR ticket right away.'}
            </p>

            <label htmlFor="fullName">Full name</label>
            <input id="fullName" autoComplete="name" value={form.fullName} className={errors.fullName ? 'invalid' : ''}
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

            <div className="row" style={{ marginTop: 18 }}>
              <button className="block" disabled={!canRegister || saving} onClick={() => submit(false)}>
                {event.full ? 'Full' : saving ? 'Registering...' : 'Register'}
              </button>
              {canWaitlist && (
                <button className="secondary block" disabled={saving} onClick={() => submit(true)}>
                  Join waitlist
                </button>
              )}
            </div>
          </div>
        )}

        {!event.registrationOpen && (
          <div className="card empty">
            {event.ended ? 'This event has ended.' : 'Registration for this event is closed.'}
          </div>
        )}
      </div>
    </>
  )
}
