import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, saveLogin } from '../../api.js'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/api/auth/login', { username, password })
      saveLogin(res.token, res.user)
      navigate('/staff')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="card narrow" style={{ marginTop: 24 }}>
      <h1>Staff sign in</h1>
      <p className="subtitle">For organizers and door staff only.</p>
      <form onSubmit={submit}>
        <label htmlFor="username">Username</label>
        <input id="username" autoComplete="username" value={username}
          onChange={(e) => setUsername(e.target.value)} required />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        {error && <div className="alert">{error}</div>}
        <button className="block" style={{ marginTop: 18 }}>Sign in</button>
      </form>
    </div>
  )
}
