import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { DateBlock, Spots } from '../ui.jsx'

export default function EventList() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/events').then(setEvents).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="alert">{error}</div>
  if (!events) return <p className="muted">Loading events...</p>

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Upcoming events</h1>
          <p className="subtitle">Free tech events in Cebu. Register and get your QR ticket.</p>
        </div>
      </div>

      {events.length === 0 && <div className="card empty">No upcoming events right now.</div>}

      {events.map((event) => (
        <Link key={event.id} to={`/events/${event.id}`} className="card event-card">
          <DateBlock iso={event.startsAt} />
          <div className="event-info">
            <div className="row spread">
              <h2>{event.title}</h2>
              {event.full && <span className="badge red">Full</span>}
            </div>
            <div className="event-meta">{event.dateLabel} · {event.timeLabel}</div>
            <div className="event-meta">{event.venue}</div>
            <Spots event={event} />
          </div>
        </Link>
      ))}
    </>
  )
}
