import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../../api.js'

const results = {
  CHECKED_IN: { color: 'green', icon: '✓', title: 'Checked in' },
  ALREADY_CHECKED_IN: { color: 'yellow', icon: '!', title: 'Already checked in' },
  INVALID: { color: 'red', icon: '✕', title: 'Invalid ticket' },
  WAITLISTED: { color: 'red', icon: '✕', title: 'On waitlist — not confirmed' },
  CANCELLED: { color: 'red', icon: '✕', title: 'Cancelled' },
  NOT_EVENT_DAY: { color: 'red', icon: '✕', title: 'Not the event day' },
}

function detail(result) {
  switch (result.result) {
    case 'ALREADY_CHECKED_IN':
      return `${result.attendeeName} was first checked in at ${result.checkedInAt}`
    case 'INVALID':
      return 'This code does not match any ticket for this event.'
    case 'NOT_EVENT_DAY':
      return 'Check-in only works on the day of the event.'
    default:
      return result.attendeeName
  }
}

export default function CheckIn() {
  const [params, setParams] = useSearchParams()
  const eventId = params.get('event') || ''
  const [events, setEvents] = useState([])
  const [counter, setCounter] = useState(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    api.get('/api/staff/dashboard').then(setEvents)
  }, [])

  useEffect(() => {
    setResult(null)
    setCounter(null)
    if (!eventId) return
    api.get(`/api/staff/events/${eventId}`).then((e) => setCounter({ checkedIn: e.checkedIn, registered: e.registered }))
    inputRef.current?.focus()
  }, [eventId])

  async function submit(e) {
    e.preventDefault()
    if (!code.trim()) return
    setError('')
    try {
      const res = await api.post(`/api/staff/events/${eventId}/check-in`, { ticketCode: code.trim() })
      setResult(res)
      setCounter({ checkedIn: res.checkedIn, registered: res.registered })
    } catch (err) {
      setError(err.message)
    }
    setCode('')
    inputRef.current?.focus()
  }

  const shown = result && results[result.result]
  const percent = counter && counter.registered > 0 ? Math.round((counter.checkedIn / counter.registered) * 100) : 0

  return (
    <div className="medium">
      <h1>Check-in</h1>
      <p className="subtitle">Choose the event, then type or scan a ticket code.</p>

      <div className="card" style={{ marginTop: 16 }}>
        <label htmlFor="event" style={{ marginTop: 0 }}>Event</label>
        <select id="event" value={eventId} onChange={(e) => setParams(e.target.value ? { event: e.target.value } : {})}>
          <option value="">Choose an event</option>
          {events.map((e) => (
            <option key={e.id} value={e.id}>{e.title} — {e.dateLabel}</option>
          ))}
        </select>

        {eventId && (
          <>
            {counter && (
              <>
                <div className="counter">
                  <strong>{counter.checkedIn} / {counter.registered}</strong>
                  <span className="muted">checked in</span>
                </div>
                <div className="progress"><span style={{ width: `${percent}%` }} /></div>
              </>
            )}

            <form onSubmit={submit}>
              <label htmlFor="code">Ticket code</label>
              <input id="code" ref={inputRef} className="mono" value={code} autoComplete="off"
                placeholder="Type or scan the ticket code" onChange={(e) => setCode(e.target.value)} />
              <button className="block" style={{ marginTop: 12 }}>Check in</button>
            </form>
          </>
        )}
      </div>

      {error && <div className="alert">{error}</div>}

      {shown && (
        <div className={`result ${shown.color}`} role="status">
          <div className="icon">{shown.icon}</div>
          <h2>{shown.title}</h2>
          <div>{detail(result)}</div>
        </div>
      )}
    </div>
  )
}
