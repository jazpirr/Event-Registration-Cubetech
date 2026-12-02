import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api.js'

const emptyEvent = {
  title: '',
  description: '',
  venue: '',
  date: '',
  startTime: '',
  endTime: '',
  capacity: 30,
  status: 'DRAFT',
}

export default function EventForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyEvent)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!id) return
    api.get(`/api/staff/events/${id}`).then((e) =>
      setForm({
        title: e.title,
        description: e.description || '',
        venue: e.venue,
        date: e.startsAt.slice(0, 10),
        startTime: e.startsAt.slice(11, 16),
        endTime: e.endsAt.slice(11, 16),
        capacity: e.capacity,
        status: e.status,
      })
    )
  }, [id])

  function update(field, value) {
    setForm({ ...form, [field]: value })
  }

  async function submit(e) {
    e.preventDefault()
    setErrors({})
    setMessage('')
    if (form.startTime && form.endTime && form.endTime <= form.startTime) {
      setErrors({ endTime: 'End time must be after start time.' })
      return
    }
    try {
      const body = { ...form, capacity: Number(form.capacity) }
      const saved = id
        ? await api.put(`/api/staff/events/${id}`, body)
        : await api.post('/api/staff/events', body)
      navigate(`/staff/events/${saved.id}`)
    } catch (err) {
      setErrors(err.fieldErrors || {})
      setMessage(err.message)
    }
  }

  function field(name, label, props = {}) {
    return (
      <>
        <label htmlFor={name}>{label}</label>
        <input id={name} value={form[name]} className={errors[name] ? 'invalid' : ''}
          onChange={(e) => update(name, e.target.value)} {...props} />
        {errors[name] && <div className="field-error">{errors[name]}</div>}
      </>
    )
  }

  return (
    <div className="card" style={{ maxWidth: 600, margin: '0 auto' }}>
      <h1>{id ? 'Edit event' : 'New event'}</h1>
      <form onSubmit={submit}>
        {field('title', 'Title', { required: true })}

        <label htmlFor="description">Description</label>
        <textarea id="description" rows={4} value={form.description}
          onChange={(e) => update('description', e.target.value)} />

        {field('venue', 'Venue', { required: true })}
        {field('date', 'Date', { type: 'date', required: true })}
        <div className="row">
          <div style={{ flex: 1 }}>{field('startTime', 'Start time', { type: 'time', required: true })}</div>
          <div style={{ flex: 1 }}>{field('endTime', 'End time', { type: 'time', required: true })}</div>
        </div>
        {field('capacity', 'Capacity', { type: 'number', min: 1, required: true })}

        <label htmlFor="status">Status</label>
        <select id="status" value={form.status} onChange={(e) => update('status', e.target.value)}>
          <option value="DRAFT">Draft (hidden from attendees)</option>
          <option value="PUBLISHED">Published</option>
          <option value="CLOSED">Closed (no new registrations)</option>
        </select>

        {message && <div className="alert">{message}</div>}

        <div className="row" style={{ marginTop: 16 }}>
          <button>Save</button>
          <button type="button" className="secondary" onClick={() => navigate(-1)}>Back</button>
        </div>
      </form>
    </div>
  )
}
