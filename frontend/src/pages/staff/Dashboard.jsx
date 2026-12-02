import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api.js'
import { StatusBadge } from '../../ui.jsx'

export default function Dashboard() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/staff/dashboard').then(setEvents).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="alert">{error}</div>
  if (!events) return <p className="muted">Loading...</p>

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="subtitle">Upcoming events and their numbers.</p>
        </div>
        <div className="row">
          <Link to="/staff/check-in" className="button secondary">Open check-in</Link>
          <Link to="/staff/events/new" className="button">+ New event</Link>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Date</th>
              <th>Status</th>
              <th>Capacity</th>
              <th>Confirmed</th>
              <th>Checked in</th>
              <th>Waitlisted</th>
              <th>Cancelled</th>
              <th>No-shows</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 && (
              <tr><td colSpan={9} className="muted">No upcoming events.</td></tr>
            )}
            {events.map((e) => (
              <tr key={e.id}>
                <td><Link to={`/staff/events/${e.id}`}><strong>{e.title}</strong></Link></td>
                <td>{e.dateLabel}<div className="muted">{e.timeLabel}</div></td>
                <td><StatusBadge status={e.status} /></td>
                <td>{e.capacity}</td>
                <td>{e.registered}</td>
                <td>{e.checkedIn}</td>
                <td>{e.waitlisted}</td>
                <td>{e.cancelled}</td>
                <td>{e.noShows ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ fontSize: '0.85rem' }}>
        Confirmed includes checked-in attendees. No-shows appear once the event starts.
      </p>
    </>
  )
}
