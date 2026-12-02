import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, downloadCsv } from '../../api.js'
import { ConfirmModal, StatusBadge, useToast } from '../../ui.jsx'

export default function Attendees() {
  const { id } = useParams()
  const toast = useToast()
  const [event, setEvent] = useState(null)
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [confirm, setConfirm] = useState(null)

  function load() {
    api.get(`/api/staff/events/${id}`).then(setEvent)
    api.get(`/api/staff/events/${id}/registrations?q=${encodeURIComponent(search)}`).then(setRows)
  }

  useEffect(load, [id, search])

  async function run(action, successText) {
    try {
      await action()
      toast(successText)
      load()
    } catch (e) {
      toast(e.message, 'error')
    }
    setConfirm(null)
  }

  function cancel(row) {
    setConfirm({
      title: 'Cancel registration?',
      message: `${row.fullName}'s registration will be cancelled and their spot released.`,
      confirmLabel: 'Cancel registration',
      danger: true,
      action: () => run(() => api.post(`/api/staff/registrations/${row.id}/cancel`), `${row.fullName}'s registration was cancelled.`),
    })
  }

  function undo(row) {
    setConfirm({
      title: 'Undo check-in?',
      message: `${row.fullName} will go back to Confirmed and can be checked in again.`,
      confirmLabel: 'Undo check-in',
      action: () => run(() => api.post(`/api/staff/registrations/${row.id}/undo-check-in`), `Check-in undone for ${row.fullName}.`),
    })
  }

  function promote() {
    setConfirm({
      title: 'Promote from waitlist?',
      message: 'The first person on the waitlist will be confirmed and emailed their ticket.',
      confirmLabel: 'Promote',
      action: () => run(() => api.post(`/api/staff/events/${id}/waitlist/promote`), 'The first person on the waitlist is now confirmed.'),
    })
  }

  if (!event) return <p className="muted">Loading...</p>

  return (
    <>
      <Link to="/staff" className="back"><span className="back-arrow">←</span>Dashboard</Link>
      <div className="page-head">
        <div>
          <div className="row">
            <h1>{event.title}</h1>
            <StatusBadge status={event.status} />
          </div>
          <p className="subtitle">{event.dateLabel} · {event.timeLabel} · {event.venue}</p>
        </div>
        <div className="row">
          <Link to={`/staff/events/${id}/edit`} className="button secondary">Edit event</Link>
          <Link to={`/staff/check-in?event=${id}`} className="button">Open check-in</Link>
        </div>
      </div>

      <div className="stats">
        <div className="stat"><span>Registered / capacity</span><strong>{event.registered} / {event.capacity}</strong></div>
        <div className="stat"><span>Checked in</span><strong>{event.checkedIn} / {event.registered}</strong></div>
        <div className="stat"><span>On waitlist</span><strong>{event.waitlisted}</strong></div>
        <div className="stat"><span>Cancelled</span><strong>{event.cancelled}</strong></div>
      </div>

      <div className="toolbar">
        <input className="search" placeholder="Search by name or ticket code" value={search}
          onChange={(e) => setSearch(e.target.value)} />
        <div className="row">
          <button className="secondary" onClick={() => run(() => downloadCsv(id), 'CSV downloaded.')}>Export CSV</button>
          <button className="secondary" disabled={event.waitlisted === 0} onClick={promote}>Promote next from waitlist</button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="card-table">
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
                <td className="cell-title"><strong>{row.fullName}</strong></td>
                <td data-label="Email">{row.email}</td>
                <td data-label="Mobile">{row.mobile}</td>
                <td data-label="Ticket" className="mono">{row.ticketCode}</td>
                <td data-label="Registered">{row.registeredAt}</td>
                <td data-label="Status">
                  <span>
                    <StatusBadge status={row.status} />
                    {row.checkedInAt && <div className="muted">{row.checkedInAt} by {row.checkedInBy}</div>}
                    {row.checkInUndoneAt && (
                      <div className="muted">Undo: {row.checkInUndoneAt} by {row.checkInUndoneBy}</div>
                    )}
                  </span>
                </td>
                <td className="cell-actions">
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

      {confirm && (
        <ConfirmModal
          title={confirm.title}
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          onConfirm={confirm.action}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  )
}
