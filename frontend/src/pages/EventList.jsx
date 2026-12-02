import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

export default function EventList() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/events').then(setEvents).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="alert">{error}</div>
  if (!events) return <p>Loading...</p>

  return (
    <>
      <h1>Upcoming events</h1>
      {events.length === 0 && <p className="muted">No upcoming events right now.</p>}
      {events.map((event) => (
        <Link key={event.id} to={`/events/${event.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="card">
            <div className="row spread">
              <h2>{event.title}</h2>
              {event.full
                ? <span className="badge full">Full</span>
                : <span className="badge open">{event.spotsLeft} of {event.capacity} spots left</span>}
            </div>
            <div>{event.dateLabel} · {event.timeLabel}</div>
            <div className="muted">{event.venue}</div>
          </div>
        </Link>
      ))}
    </>
  )
}
