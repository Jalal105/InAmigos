import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function AdminSignup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [adminSecret, setAdminSecret] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSignup(e) {
    e.preventDefault()
    if (!name || !email || !password || !adminSecret) {
      setError('Please fill in all fields.')
      return
    }
    setLoading(true)
    setError('')

    try {
      await axios.post(`${API_BASE}/admin/signup`, {
        name,
        email,
        password,
        adminSecret
      })
      toast.success('Admin registered successfully! Please log in.')
      navigate('/admin/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-page">
      <div className="login-card">
        <div className="login-logo">
          <div style={{ fontSize: '2.5rem' }}>🔑</div>
          <h2>Admin Registration</h2>
          <p>Create a new Administrator Account</p>
        </div>

        <form onSubmit={handleSignup} noValidate>
          <div className="form-grid" style={{ gap: '0.85rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="adminRegName">Full Name</label>
              <input
                id="adminRegName"
                type="text"
                className="form-input"
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="adminRegEmail">Email Address</label>
              <input
                id="adminRegEmail"
                type="email"
                className="form-input"
                placeholder="admin@inamigosfoundation.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="adminRegPassword">Password</label>
              <input
                id="adminRegPassword"
                type="password"
                className="form-input"
                placeholder="•••••••• (Min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="adminRegSecret">Admin Registration Secret</label>
              <input
                id="adminRegSecret"
                type="text"
                className="form-input"
                placeholder="System Secret Code"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
              />
              <span className="field-hint" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                Default: InAmigosAdmin2026
              </span>
            </div>
          </div>

          {error && <div className="login-error">⚠ {error}</div>}

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Creating Account…' : '🔑 Register Admin'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem' }}>
          <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Already have an account? </span>
          <Link to="/admin/login" style={{ color: 'var(--clr-primary-light)', fontWeight: 600, textDecoration: 'underline' }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}
