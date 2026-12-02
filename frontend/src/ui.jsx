const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const STATUS = {
  CONFIRMED: { label: 'Confirmed', color: 'blue' },
  CHECKED_IN: { label: 'Checked in', color: 'green' },
  WAITLISTED: { label: 'Waitlisted', color: 'yellow' },
  CANCELLED: { label: 'Cancelled', color: 'red' },
  DRAFT: { label: 'Draft', color: '' },
  PUBLISHED: { label: 'Published', color: 'green' },
  CLOSED: { label: 'Closed', color: 'red' },
}

export function DateBlock({ iso }) {
  return (
    <div className="date-block">
      <span className="month">{MONTHS[Number(iso.slice(5, 7)) - 1]}</span>
      <span className="day">{Number(iso.slice(8, 10))}</span>
    </div>
  )
}

export function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, color: '' }
  return <span className={`badge ${s.color}`}>{s.label}</span>
}

export function Spots({ event }) {
  const percent = Math.min(100, Math.round((event.registered / event.capacity) * 100))
  return (
    <div className="spots">
      <div className="spots-text">
        {event.full ? 'Full' : `${event.spotsLeft} of ${event.capacity} spots left`}
      </div>
      <div className={event.full ? 'spots-bar full' : 'spots-bar'}>
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
