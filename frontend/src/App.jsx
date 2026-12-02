import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { getStaff, getToken, logout } from './api.js'
import { ToastProvider } from './ui.jsx'
import Home from './pages/Home.jsx'
import EventList from './pages/EventList.jsx'
import EventDetails from './pages/EventDetails.jsx'
import TicketPage from './pages/TicketPage.jsx'
import Login from './pages/staff/Login.jsx'
import Dashboard from './pages/staff/Dashboard.jsx'
import EventForm from './pages/staff/EventForm.jsx'
import Attendees from './pages/staff/Attendees.jsx'
import CheckIn from './pages/staff/CheckIn.jsx'

function RequireStaff({ children }) {
  return getToken() ? children : <Navigate to="/staff/login" replace />
}

function Header() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const staff = getStaff()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    setOpen(false)
  }, [pathname])

  function handleLogout(e) {
    e.preventDefault()
    logout()
    navigate('/staff/login')
  }

  return (
    <header>
      <div className="header-inner">
        <Link to="/" className="brand">
          <span>Cebu</span>
          <span>Events</span>
        </Link>
        {staff && (
          <button className="menu-button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
        )}
        <nav className={staff ? (open ? 'staff-nav open' : 'staff-nav') : ''}>
          <NavLink to="/events">Events</NavLink>
          <NavLink to="/ticket">My ticket</NavLink>
          {staff ? (
            <>
              <NavLink to="/staff" end>Dashboard</NavLink>
              <NavLink to="/staff/check-in">Check-in</NavLink>
              <a href="#" onClick={handleLogout}>Log out</a>
            </>
          ) : (
            <NavLink to="/staff/login">Staff</NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer>
      <div className="footer-inner">
        <div className="footer-brand">Cebu Events</div>
        <div className="muted">Free tech events in Cebu. Register, get a QR ticket, walk in.</div>
      </div>
    </footer>
  )
}

function NotFound() {
  return (
    <div className="card empty">
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="button">Go home</Link>
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <ToastProvider>
      <Header />
      {isHome ? (
        <Home />
      ) : (
        <main>
          <Routes>
            <Route path="/events" element={<EventList />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route path="/ticket" element={<TicketPage />} />
            <Route path="/staff/login" element={<Login />} />
            <Route path="/staff" element={<RequireStaff><Dashboard /></RequireStaff>} />
            <Route path="/staff/events/new" element={<RequireStaff><EventForm /></RequireStaff>} />
            <Route path="/staff/events/:id/edit" element={<RequireStaff><EventForm /></RequireStaff>} />
            <Route path="/staff/events/:id" element={<RequireStaff><Attendees /></RequireStaff>} />
            <Route path="/staff/check-in" element={<RequireStaff><CheckIn /></RequireStaff>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      )}
      <Footer />
    </ToastProvider>
  )
}
