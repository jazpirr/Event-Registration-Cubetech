import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../../api.js'

const results = {
  CHECKED_IN: { color: 'green', title: 'Checked in' },
  ALREADY_CHECKED_IN: { color: 'yellow', title: 'Already checked in' },
  INVALID: { color: 'red', title: 'Invalid ticket' },
  WAITLISTED: { color: 'red', title: 'On waitlist — not confirmed' },
  CANCELLED: { color: 'red', title: 'Cancelled' },
  NOT_EVENT_DAY: { color: 'red', title: 'Not the event day' },
}

function detail(result) {
  switch (result.result) {
    case 'CHECKED_IN':
      return result.attendeeName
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

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <h1>Check-in</h1>

      <label htmlFor="event">Event</label>
      <select id="event" value={eventId} onChange={(e) => setParams(e.target.value ? { event: e.target.value } : {})}>
        <option value="">Choose an event</option>
        {events.map((e) => (
          <option key={e.id} value={e.id}>{e.title} — {e.dateLabel}</option>
        ))}
      </select>

      {eventId && (
        <>
          {counter && <p className="counter">{counter.checkedIn} / {counter.registered} checked in</p>}

          <form onSubmit={submit}>
            <label htmlFor="code">Ticket code</label>
            <input id="code" ref={inputRef} value={code} autoComplete="off" placeholder="Type or scan the ticket code"
              onChange={(e) => setCode(e.target.value)} />
            <button style={{ marginTop: 12, width: '100%' }}>Check in</button>
          </form>

          {error && <div className="alert">{error}</div>}

          {shown && (
            <div className={`result ${shown.color}`} role="status">
              <h2>{shown.title}</h2>
              <div>{detail(result)}</div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
