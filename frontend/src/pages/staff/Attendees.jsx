import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, downloadCsv } from '../../api.js'
import { StatusBadge } from '../../ui.jsx'

export default function Attendees() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState(null)

  function load() {
    api.get(`/api/staff/events/${id}`).then(setEvent)
    api.get(`/api/staff/events/${id}/registrations?q=${encodeURIComponent(search)}`).then(setRows)
  }

  useEffect(load, [id, search])

  async function run(action, successText) {
    setMessage(null)
    try {
      await action()
      setMessage({ type: 'success', text: successText })
      load()
    } catch (e) {
      setMessage({ type: 'error', text: e.message })
    }
  }

  function cancel(row) {
    if (!window.confirm(`Cancel the registration of ${row.fullName}?`)) return
    run(() => api.post(`/api/staff/registrations/${row.id}/cancel`), `${row.fullName}'s registration was cancelled.`)
  }

  function undo(row) {
    if (!window.confirm(`Undo the check-in of ${row.fullName}?`)) return
    run(() => api.post(`/api/staff/registrations/${row.id}/undo-check-in`), `Check-in undone for ${row.fullName}.`)
  }

  function promote() {
    run(() => api.post(`/api/staff/events/${id}/waitlist/promote`), 'The first person on the waitlist is now confirmed.')
  }

  if (!event) return <p className="muted">Loading...</p>

  return (
    <>
      <p><Link to="/staff">← Dashboard</Link></p>
      <div className="page-head">
        <div>
          <div className="row">
            <h1>{event.title}</h1>
            <StatusBadge status={event.status} />
          </div>
          <p className="subtitle">{event.dateLabel} · {event.timeLabel} · {event.venue}</p>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><strong>{event.registered} / {event.capacity}</strong>registered / capacity</div>
        <div className="stat"><strong>{event.checkedIn} / {event.registered}</strong>checked in / registered</div>
        <div className="stat"><strong>{event.waitlisted}</strong>on waitlist</div>
        <div className="stat"><strong>{event.cancelled}</strong>cancelled</div>
      </div>

      <div className="toolbar">
        <Link to={`/staff/check-in?event=${id}`} className="button">Open check-in</Link>
        <Link to={`/staff/events/${id}/edit`} className="button secondary">Edit event</Link>
        <button className="secondary" onClick={() => run(() => downloadCsv(id), 'CSV downloaded.')}>Export CSV</button>
        <button className="secondary" disabled={event.waitlisted === 0} onClick={promote}>Promote next from waitlist</button>
      </div>

      {message && <div className={message.type === 'success' ? 'alert success' : 'alert'}>{message.text}</div>}

      <input placeholder="Search by name or ticket code" value={search}
        onChange={(e) => setSearch(e.target.value)} style={{ marginBottom: 16 }} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Ticket code</th>
              <th>Registered at</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7} className="muted">No registrations found.</td></tr>
            )}
            {rows.map((row) => (
              <tr key={row.id}>
                <td><strong>{row.fullName}</strong></td>
                <td>{row.email}</td>
                <td>{row.mobile}</td>
                <td className="mono">{row.ticketCode}</td>
                <td>{row.registeredAt}</td>
                <td>
                  <StatusBadge status={row.status} />
                  {row.checkedInAt && <div className="muted">{row.checkedInAt} by {row.checkedInBy}</div>}
                  {row.checkInUndoneAt && (
                    <div className="muted">Undo: {row.checkInUndoneAt} by {row.checkInUndoneBy}</div>
                  )}
                </td>
                <td>
                  {(row.status === 'CONFIRMED' || row.status === 'WAITLISTED') && (
                    <button className="small danger" onClick={() => cancel(row)}>Cancel</button>
                  )}
                  {row.status === 'CHECKED_IN' && (
                    <button className="small secondary" onClick={() => undo(row)}>Undo check-in</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
