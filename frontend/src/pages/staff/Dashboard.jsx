import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api.js'

export default function Dashboard() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/staff/dashboard').then(setEvents).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="alert">{error}</div>
  if (!events) return <p>Loading...</p>

  return (
    <>
      <div className="row spread">
        <h1>Dashboard</h1>
        <Link to="/staff/events/new" className="button">New event</Link>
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
            {events.map((e) => (
              <tr key={e.id}>
                <td><Link to={`/staff/events/${e.id}`}>{e.title}</Link></td>
                <td>{e.dateLabel}<br /><span className="muted">{e.timeLabel}</span></td>
                <td><span className="badge">{e.status}</span></td>
                <td>{e.capacity}</td>
                <td>{e.confirmed + e.checkedIn}</td>
                <td>{e.checkedIn}</td>
                <td>{e.waitlisted}</td>
                <td>{e.cancelled}</td>
                <td>{e.noShows ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">Confirmed includes checked-in attendees. No-shows appear once the event starts.</p>
    </>
  )
}
