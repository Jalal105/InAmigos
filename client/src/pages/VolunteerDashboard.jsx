import { useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import './VolunteerDashboard.css'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'

export default function VolunteerDashboard() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [newTask, setNewTask] = useState('')
  const [taskLoading, setTaskLoading] = useState(false)

  // Form states
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [pinCode, setPinCode] = useState('')
  const [occupation, setOccupation] = useState('')

  useEffect(() => {
    fetchProfile()
  }, [])

  function getAuthHeaders() {
    const token = localStorage.getItem('iaf_volunteer_token')
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  async function fetchProfile() {
    try {
      const { data } = await axios.get(`${API_BASE}/volunteers/profile`, {
        headers: getAuthHeaders()
      })
      if (data.success) {
        setProfile(data.data)
        // Set form fields
        setPhone(data.data.phone || '')
        setCity(data.data.city || '')
        setState(data.data.state || '')
        setPinCode(data.data.pinCode || '')
        setOccupation(data.data.occupation || '')
      }
    } catch {
      toast.error('Failed to load profile details.')
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdateProfile(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await axios.put(
        `${API_BASE}/volunteers/profile`,
        { phone, city, state, pinCode, occupation },
        { headers: getAuthHeaders() }
      )
      if (data.success) {
        toast.success('Profile updated successfully! ✨')
        setProfile(data.data)
        setEditing(false)
      }
    } catch {
      toast.error('Failed to update profile.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAddTask(e) {
    e.preventDefault()
    if (!newTask.trim()) return
    setTaskLoading(true)
    try {
      const { data } = await axios.post(
        `${API_BASE}/volunteers/complete-task`,
        { task: newTask },
        { headers: getAuthHeaders() }
      )
      if (data.success) {
        toast.success('Task marked as completed! 🎉')
        setProfile(data.data)
        setNewTask('')
      }
    } catch {
      toast.error('Failed to complete task.')
    } finally {
      setTaskLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('iaf_volunteer_token')
    localStorage.removeItem('iaf_volunteer_info')
    window.location.href = '/login'
  }

  if (loading && !profile) {
    return (
      <div className="vol-loading">
        <div className="spinner"></div>
        <p>Loading your volunteer dashboard...</p>
      </div>
    )
  }

  return (
    <div className="vol-dashboard">
      {/* Top Header */}
      <header className="vol-header">
        <div className="vol-header-logo">
          🤝 <span>In</span>Amigos <span className="vol-badge">Volunteer Portal</span>
        </div>
        <div className="vol-header-user">
          <span 
            onClick={() => window.location.href = '/'} 
            style={{ 
              cursor: 'pointer', 
              transition: 'color 0.25s',
              textDecoration: 'underline',
              color: '#c5cbdc'
            }}
            onMouseEnter={(e) => e.target.style.color = '#ff6b35'}
            onMouseLeave={(e) => e.target.style.color = '#c5cbdc'}
            title="Back to Home Page"
          >
            {profile?.email || profile?.fullName}
          </span>
          <button className="vol-logout-btn" onClick={handleLogout}>
            Logout 🚪
          </button>
        </div>
      </header>

      <main className="vol-main-grid">
        {/* Profile Card & Info */}
        <section className="vol-card vol-profile-section">
          <div className="profile-header">
            <div className="profile-avatar">
              {profile?.fullName?.split(' ').map(n => n[0]).join('')}
            </div>
            <h3>{profile?.fullName}</h3>
            <span className="status-pill active">Approved Volunteer</span>
          </div>

          {!editing ? (
            <div className="profile-details">
              <div className="detail-item"><strong>📧 Email:</strong> {profile?.email}</div>
              <div className="detail-item"><strong>📞 Phone:</strong> {profile?.phone}</div>
              <div className="detail-item"><strong>📍 Location:</strong> {profile?.city}, {profile?.state} ({profile?.pinCode})</div>
              <div className="detail-item"><strong>💼 Occupation:</strong> {profile?.occupation || 'N/A'}</div>
              <div className="detail-item"><strong>🕒 Hours/Week:</strong> {profile?.hoursPerWeek} hours</div>
              <button className="btn-edit-profile" onClick={() => setEditing(true)}>
                ✏️ Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={handleUpdateProfile} className="profile-edit-form">
              <div className="form-group">
                <label>Phone</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>City</label>
                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>State</label>
                <input type="text" value={state} onChange={(e) => setState(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Pin Code</label>
                <input type="text" value={pinCode} onChange={(e) => setPinCode(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Occupation</label>
                <input type="text" value={occupation} onChange={(e) => setOccupation(e.target.value)} />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-save">Save</button>
                <button type="button" className="btn-cancel" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          )}
        </section>

        {/* Assigned Campaigns & Task Tracker */}
        <div className="vol-right-column">
          {/* Campaigns */}
          <section className="vol-card">
            <h4>📢 Assigned Campaigns & Events</h4>
            {profile?.assignedCampaigns?.length === 0 ? (
              <div className="empty-state">
                <p>No active campaigns assigned to you yet.</p>
              </div>
            ) : (
              <div className="campaigns-list">
                {profile?.assignedCampaigns?.map(c => (
                  <div key={c._id} className="campaign-item">
                    <div className="campaign-info">
                      <h5>{c.name}</h5>
                      <p>{c.description}</p>
                      <span className={`type-tag ${c.type}`}>{c.type}</span>
                    </div>
                    <div className="campaign-meta">
                      <span>📅 {new Date(c.date).toLocaleDateString()}</span>
                      <span className={`status-tag ${c.status}`}>{c.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Tasks Tracker */}
          <section className="vol-card">
            <h4>✅ Completed Tasks Tracker</h4>
            <form onSubmit={handleAddTask} className="task-add-form">
              <input
                type="text"
                placeholder="What task did you complete today?"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                required
              />
              <button type="submit" disabled={taskLoading}>
                {taskLoading ? 'Saving...' : 'Add Task'}
              </button>
            </form>

            {profile?.completedTasks?.length === 0 ? (
              <p className="empty-tasks">No tasks logged yet. Start tracking your contributions!</p>
            ) : (
              <ul className="tasks-list">
                {profile?.completedTasks?.map((task, idx) => (
                  <li key={idx} className="task-item">
                    <span>✔️ {task}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
