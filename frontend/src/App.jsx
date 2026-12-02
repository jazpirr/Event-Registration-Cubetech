import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { getStaff, getToken, logout } from './api.js'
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
  useLocation()
  const staff = getStaff()

  function handleLogout() {
    logout()
    navigate('/staff/login')
  }

  return (
    <header>
      <div className="header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">CE</span>
          Cebu Events
        </Link>
        <nav>
          <NavLink to="/" end>Events</NavLink>
          <NavLink to="/ticket">Find my ticket</NavLink>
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

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<EventList />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/ticket" element={<TicketPage />} />
          <Route path="/staff/login" element={<Login />} />
          <Route path="/staff" element={<RequireStaff><Dashboard /></RequireStaff>} />
          <Route path="/staff/events/new" element={<RequireStaff><EventForm /></RequireStaff>} />
          <Route path="/staff/events/:id/edit" element={<RequireStaff><EventForm /></RequireStaff>} />
          <Route path="/staff/events/:id" element={<RequireStaff><Attendees /></RequireStaff>} />
          <Route path="/staff/check-in" element={<RequireStaff><CheckIn /></RequireStaff>} />
          <Route path="*" element={<div className="card empty">Page not found.</div>} />
        </Routes>
      </main>
    </>
  )
}
