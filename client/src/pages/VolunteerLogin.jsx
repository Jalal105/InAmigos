import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function VolunteerLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    if (!email || !password) {
      setError('Please enter both email and password.')
      return
    }
    setLoading(true)
    setError('')

    try {
      const { data } = await axios.post(`${API_BASE}/volunteers/login`, { email, password })
      localStorage.setItem('iaf_volunteer_token', data.token)
      localStorage.setItem('iaf_volunteer_info', JSON.stringify(data.volunteer))
      toast.success('Logged in successfully! 🤝')
      navigate('/')
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.'
      setError(message)
      if (err.response?.status === 403) {
        toast.error(message, { duration: 5000 })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <div className="admin-login-page" style={{ paddingTop: 'var(--nav-height)' }}>
        <div className="login-card">
          <div className="login-logo">
            <div style={{ fontSize: '2.5rem' }}>🤝</div>
            <h2>Volunteer Login</h2>
            <p>InAmigos Foundation Portal</p>
          </div>

          <form onSubmit={handleLogin} noValidate>
            <div className="form-grid" style={{ gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="volEmail">Email Address</label>
                <input
                  id="volEmail"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="volPassword">Password</label>
                <input
                  id="volPassword"
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="login-error" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
                ⚠ {error}
              </div>
            )}

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? 'Signing in…' : '🔓 Sign In'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
            <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>New to InAmigos? </span>
            <Link to="/volunteer" style={{ color: 'var(--clr-primary-light)', fontWeight: 600, textDecoration: 'underline' }}>
              Apply as a Volunteer
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}
