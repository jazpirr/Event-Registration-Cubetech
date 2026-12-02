import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, getStaff } from '../../api.js'
import { StatusBadge } from '../../ui.jsx'

export default function Dashboard() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const staff = getStaff()

  useEffect(() => {
    api.get('/api/staff/dashboard').then(setEvents).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="alert">{error}</div>
  if (!events) return <p className="muted">Loading...</p>

  const total = (field) => events.reduce((sum, e) => sum + e[field], 0)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="subtitle">Welcome back{staff?.name ? `, ${staff.name}` : ''}. Here are your upcoming events.</p>
        </div>
        <div className="row">
          <Link to="/staff/check-in" className="button secondary">Open check-in</Link>
          <Link to="/staff/events/new" className="button">+ New event</Link>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><span>Upcoming events</span><strong>{events.length}</strong></div>
        <div className="stat"><span>Confirmed</span><strong>{total('registered')}</strong></div>
        <div className="stat"><span>Checked in</span><strong>{total('checkedIn')}</strong></div>
        <div className="stat"><span>Waitlisted</span><strong>{total('waitlisted')}</strong></div>
      </div>

      <div className="table-wrap">
        <table className="card-table">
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
              <tr><td colSpan={9} className="muted">No upcoming events. Create one to get started.</td></tr>
            )}
            {events.map((e) => (
              <tr key={e.id}>
                <td className="cell-title"><Link to={`/staff/events/${e.id}`}><strong>{e.title}</strong></Link></td>
                <td data-label="Date"><span>{e.dateLabel}<div className="muted">{e.timeLabel}</div></span></td>
                <td data-label="Status"><StatusBadge status={e.status} /></td>
                <td data-label="Capacity">{e.capacity}</td>
                <td data-label="Confirmed">{e.registered}</td>
                <td data-label="Checked in">{e.checkedIn}</td>
                <td data-label="Waitlisted">{e.waitlisted}</td>
                <td data-label="Cancelled">{e.cancelled}</td>
                <td data-label="No-shows">{e.noShows ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Confirmed includes checked-in attendees. No-shows appear once the event starts.
      </p>
    </>
  )
}
