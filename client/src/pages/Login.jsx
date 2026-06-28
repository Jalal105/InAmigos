import { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [activeTab, setActiveTab] = useState('volunteer') // 'volunteer' | 'admin'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Set active tab based on query param if present (e.g. /login?role=admin)
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const role = params.get('role')
    if (role === 'admin' || role === 'volunteer') {
      setActiveTab(role)
    }
    setError('')
    setEmail('')
    setPassword('')
  }, [location])

  async function handleLogin(e) {
    e.preventDefault()
    if (!email || !password) {
      setError('Please enter both email and password.')
      return
    }
    setLoading(true)
    setError('')

    try {
      if (activeTab === 'volunteer') {
        const { data } = await axios.post(`${API_BASE}/volunteers/login`, { email, password })
        localStorage.setItem('iaf_volunteer_token', data.token)
        localStorage.setItem('iaf_volunteer_info', JSON.stringify(data.volunteer))
        toast.success('Logged in successfully as Volunteer! 🤝')
        navigate('/volunteer/dashboard')
      } else {
        const { data } = await axios.post(`${API_BASE}/admin/login`, { email, password })
        localStorage.setItem('iaf_admin_token', data.token)
        localStorage.setItem('iaf_admin_info', JSON.stringify(data.admin))
        toast.success('Logged in successfully as Admin! 🔑')
        navigate('/admin')
      }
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
        <div className="login-card" style={{ width: '100%', maxWidth: '440px' }}>
          
          {/* Tab Selector */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '4px', marginBottom: '2rem' }}>
            <button
              onClick={() => { setActiveTab('volunteer'); setError('') }}
              style={{
                flex: 1,
                padding: '0.65rem',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: activeTab === 'volunteer' ? '#fff' : 'rgba(255,255,255,0.5)',
                background: activeTab === 'volunteer' ? 'var(--clr-primary)' : 'transparent',
                transition: 'all 0.2s ease'
              }}
            >
              🤝 Volunteer Login
            </button>
            <button
              onClick={() => { setActiveTab('admin'); setError('') }}
              style={{
                flex: 1,
                padding: '0.65rem',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: activeTab === 'admin' ? '#fff' : 'rgba(255,255,255,0.5)',
                background: activeTab === 'admin' ? 'var(--clr-primary)' : 'transparent',
                transition: 'all 0.2s ease'
              }}
            >
              🔐 Admin Login
            </button>
          </div>

          <div className="login-logo" style={{ marginBottom: '1.5rem' }}>
            <h2>{activeTab === 'volunteer' ? 'Volunteer Portal' : 'Admin Portal'}</h2>
            <p>{activeTab === 'volunteer' ? 'InAmigos Foundation' : 'Authorized Personnel Only'}</p>
          </div>

          <form onSubmit={handleLogin} noValidate>
            <div className="form-grid" style={{ gap: '1rem', marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="loginEmail">Email Address</label>
                <input
                  id="loginEmail"
                  type="email"
                  className="form-input"
                  placeholder={activeTab === 'volunteer' ? 'you@example.com' : 'admin@inamigosfoundation.org'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="loginPassword">Password</label>
                <input
                  id="loginPassword"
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
              {loading ? 'Signing in…' : `Sign In as ${activeTab === 'volunteer' ? 'Volunteer' : 'Admin'}`}
            </button>
          </form>

          {activeTab === 'volunteer' ? (
            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>New to InAmigos? </span>
              <Link to="/volunteer" style={{ color: 'var(--clr-primary-light)', fontWeight: 600, textDecoration: 'underline' }}>
                Apply as a Volunteer
              </Link>
            </div>
          ) : (
            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>New Admin? </span>
              <Link to="/admin/signup" style={{ color: 'var(--clr-primary-light)', fontWeight: 600, textDecoration: 'underline' }}>
                Register Admin
              </Link>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}
