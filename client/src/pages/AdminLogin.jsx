import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    if (!email || !password) {
      setError('Please enter email and password.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data } = await axios.post(`${API_BASE}/admin/login`, { email, password })
      localStorage.setItem('iaf_admin_token', data.token)
      localStorage.setItem('iaf_admin_info', JSON.stringify(data.admin))
      navigate('/admin')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-page">
      <div className="login-card">
        <div className="login-logo">
          <div style={{ fontSize: '2.5rem' }}>🤝</div>
          <h2>InAmigos Admin</h2>
          <p>Volunteer Management Portal</p>
        </div>

        <form onSubmit={handleLogin} noValidate>
          <div className="form-grid" style={{ gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="adminEmail">Email Address</label>
              <input
                id="adminEmail"
                type="email"
                className="form-input"
                placeholder="admin@inamigosfoundation.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="adminPassword">Password</label>
              <input
                id="adminPassword"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && <div className="login-error">⚠ {error}</div>}

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Signing in…' : '🔐 Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)' }}>
          Authorized personnel only — InAmigos Foundation © 2026
        </p>
      </div>
    </div>
  )
}
