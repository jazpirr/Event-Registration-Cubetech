import { useEffect, useState } from 'react'
import { cachedEvents, loadEvents } from '../api.js'
import { EventCard, EventListSkeleton } from '../ui.jsx'

export default function EventList() {
  const [events, setEvents] = useState(cachedEvents)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadEvents().then(setEvents).catch((e) => setError(e.message))
  }, [])

  const term = search.trim().toLowerCase()
  const shown = (events || []).filter((e) =>
    !term || e.title.toLowerCase().includes(term) || e.venue.toLowerCase().includes(term)
  )

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Upcoming events</h1>
          <p className="subtitle">Free tech events in Cebu. Register and get your QR ticket.</p>
        </div>
        <input className="search" placeholder="Search events or venues" value={search}
          onChange={(e) => setSearch(e.target.value)} />
      </div>

      {error && !events && <div className="alert">{error}</div>}
      {!events && !error && <EventListSkeleton />}
      {events && shown.length === 0 && (
        <div className="card empty">{term ? 'No events match your search.' : 'No upcoming events right now.'}</div>
      )}

      <div className="event-list">
        {shown.map((event) => <EventCard key={event.id} event={event} />)}
      </div>
    </>
  )
}
