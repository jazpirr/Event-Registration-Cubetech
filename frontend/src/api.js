const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export function getToken() {
  return localStorage.getItem('token')
}

export function getStaff() {
  const staff = localStorage.getItem('staff')
  return staff ? JSON.parse(staff) : null
}

export function saveLogin(token, staff) {
  localStorage.setItem('token', token)
  localStorage.setItem('staff', JSON.stringify(staff))
}

export function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('staff')
}

async function request(method, path, body) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(API_URL + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (res.status === 401 && path.startsWith('/api/staff')) {
    logout()
    window.location.href = '/staff/login'
    return
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw {
      status: res.status,
      code: data?.code,
      message: data?.message || 'Something went wrong.',
      fieldErrors: data?.fieldErrors || {},
    }
  }
  return data
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body ?? {}),
  put: (path, body) => request('PUT', path, body),
}

export async function downloadCsv(eventId) {
  const res = await fetch(`${API_URL}/api/staff/events/${eventId}/registrations.csv`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (!res.ok) throw { message: 'Could not export CSV.' }
  const disposition = res.headers.get('Content-Disposition') || ''
  const filename = disposition.match(/filename="(.+)"/)?.[1] || 'attendees.csv'
  const url = URL.createObjectURL(await res.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function cachedEvents() {
  try {
    return JSON.parse(localStorage.getItem('events')) || null
  } catch {
    return null
  }
}

export async function loadEvents() {
  const events = await api.get('/api/events')
  localStorage.setItem('events', JSON.stringify(events))
  return events
}
