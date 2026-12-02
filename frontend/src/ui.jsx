import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

const STATUS = {
  CONFIRMED: { label: 'Confirmed', color: 'blue' },
  CHECKED_IN: { label: 'Checked in', color: 'green' },
  WAITLISTED: { label: 'Waitlisted', color: 'yellow' },
  CANCELLED: { label: 'Cancelled', color: 'red' },
  DRAFT: { label: 'Draft', color: '' },
  PUBLISHED: { label: 'Published', color: 'green' },
  CLOSED: { label: 'Closed', color: 'red' },
}

const PHOTOS = ['/images/audience.jpg', '/images/meetup.jpg', '/images/networking.jpg', '/images/hackathon.jpg', '/images/mic.jpg']

export function photo(id) {
  return PHOTOS[Number(id) % PHOTOS.length]
}

export function shortDate(iso) {
  return `${iso.slice(8, 10)} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`
}

export function DateBlock({ iso }) {
  return (
    <div className="date-block">
      <span className="day">{iso.slice(8, 10)}</span>
      <span className="month">{MONTHS[Number(iso.slice(5, 7)) - 1]}</span>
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
        <span>{event.full ? 'Full' : `${event.spotsLeft} of ${event.capacity} spots left`}</span>
        <span>{percent}%</span>
      </div>
      <div className={event.full ? 'spots-bar full' : 'spots-bar'}>
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export function EventCard({ event }) {
  return (
    <Link to={`/events/${event.id}`} className="event-row">
      <DateBlock iso={event.startsAt} />
      <img className="event-thumb" src={photo(event.id)} alt="" loading="lazy" />
      <div className="event-row-main">
        <h3>{event.title}</h3>
        <div className="event-meta">{event.timeLabel} · {event.venue}</div>
      </div>
      <div className="event-row-side">
        {event.full ? <span className="badge red">Full</span> : <span className="event-meta">{event.spotsLeft} spots left</span>}
        <span className="arrow">→</span>
      </div>
    </Link>
  )
}

export function Modal({ title, onClose, children, footer, wide }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={wide ? 'modal wide' : 'modal'} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmModal({ title, message, confirmLabel, danger, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} footer={
      <>
        <button className="secondary" onClick={onClose} disabled={busy}>Go back</button>
        <button className={danger ? 'danger solid' : ''} onClick={confirm} disabled={busy}>
          {busy ? 'Please wait...' : confirmLabel}
        </button>
      </>
    }>
      <p style={{ margin: 0 }}>{message}</p>
    </Modal>
  )
}

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback((text, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((list) => [...list, { id, text, type }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3500)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>{t.text}</div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

export function TicketIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" />
      <path d="M13 6v2M13 11v2M13 16v2" />
    </svg>
  )
}

export function LockIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

export function EventListSkeleton() {
  return (
    <div className="event-list">
      {[0, 1, 2].map((i) => (
        <div key={i} className="event-row skeleton-row">
          <span className="skeleton" style={{ width: 56, height: 44 }} />
          <span className="skeleton event-thumb" />
          <div>
            <span className="skeleton" style={{ width: '60%', height: 22 }} />
            <span className="skeleton" style={{ width: '40%', height: 14, marginTop: 10 }} />
          </div>
        </div>
      ))}
    </div>
  )
}
