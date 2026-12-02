import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cachedEvents, loadEvents } from '../api.js'
import { EventCard, EventListSkeleton, shortDate } from '../ui.jsx'

const steps = [
  { title: 'Pick an event', text: 'Meetups, workshops and pitch nights around Cebu.' },
  { title: 'Register', text: 'Name, email and mobile. No account needed.' },
  { title: 'Get your QR', text: 'Your ticket shows up right away and lands in your inbox.' },
  { title: 'Walk in', text: 'Staff scan your code at the door and you are in.' },
]

function HeroDate({ event, align }) {
  if (!event) return <span />
  return (
    <Link to={`/events/${event.id}`} className={align === 'right' ? 'hero-date right' : 'hero-date'}>
      <strong>{shortDate(event.startsAt)}</strong>
      <span>{event.title}</span>
    </Link>
  )
}

export default function Home() {
  const [events, setEvents] = useState(cachedEvents)

  useEffect(() => {
    loadEvents().then(setEvents).catch(() => setEvents((current) => current || []))
  }, [])

  const list = events || []
  const [first, second] = list

  return (
    <>
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <img src="/images/hero-1.jpg" alt="" />
        </div>
        <div className="eyebrow">Free tech events · Cebu City</div>
        <h1>
          <span>Where Cebu</span>
          <span>meets up</span>
        </h1>
        <div className="hero-dates">
          <HeroDate event={first} />
          <HeroDate event={second} align="right" />
        </div>
        <p>Register in a minute. Walk in with one QR code.</p>
        <div className="row hero-actions">
          <Link to="/events" className="button large">Get your ticket</Link>
          <Link to="/ticket" className="button large secondary">Find my ticket</Link>
        </div>
      </section>

      <main>
        <section className="section">
          <div className="section-head">
            <h2>Upcoming</h2>
            <Link to="/events" className="link">All events →</Link>
          </div>
          {!events && <EventListSkeleton />}
          {events && list.length === 0 && <p className="muted">No upcoming events right now. Check back soon.</p>}
          <div className="event-list">
            {list.slice(0, 4).map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        </section>

        <section className="section split">
          <div>
            <h2 className="split-title">How it works</h2>
            <p className="muted">From sign-up to the door in four steps. No app, no account, no fees.</p>
          </div>
          <div>
            <ol className="steps">
              {steps.map((step, i) => (
                <li key={step.title}>
                  <span className="step-number">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="cta">
          <div>
            <h2>Lost your ticket?</h2>
            <p>Look it up with your code, or have it sent to your email again.</p>
          </div>
          <Link to="/ticket" className="button secondary">Find my ticket</Link>
        </section>
      </main>
    </>
  )
}
