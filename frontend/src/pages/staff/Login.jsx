import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, saveLogin } from '../../api.js'
import { LockIcon } from '../../ui.jsx'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/api/auth/login', { username, password })
      saveLogin(res.token, res.user)
      navigate('/staff')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="narrow" style={{ marginTop: 32 }}>
      <div className="card">
        <div className="card-icon"><LockIcon /></div>
        <h1>Staff sign in</h1>
        <p className="subtitle">For organizers and door staff only.</p>
        <form onSubmit={submit}>
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" autoFocus value={username}
            onChange={(e) => setUsername(e.target.value)} required />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} required />
          {error && <div className="alert">{error}</div>}
          <button className="block" style={{ marginTop: 20 }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
