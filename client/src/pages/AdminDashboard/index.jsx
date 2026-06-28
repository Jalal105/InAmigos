import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function getAuthHeaders() {
  const token = localStorage.getItem('iaf_admin_token')
  return { Authorization: `Bearer ${token}` }
}

const STATUS_LABELS = { pending: '🕐 Pending', approved: '✅ Approved', rejected: '❌ Rejected' }
const USER_STATUS_LABELS = { active: '🟢 Active', suspended: '🔴 Suspended', inactive: '⚪ Inactive' }

export default function AdminDashboard() {
  const navigate = useNavigate()
  const adminInfo = JSON.parse(localStorage.getItem('iaf_admin_info') || '{}')

  // Tabs: 'volunteers' | 'admins' | 'users' | 'campaigns' | 'auditLogs'
  const [currentTab, setCurrentTab] = useState('volunteers')

  // Data states
  const [volunteers, setVolunteers] = useState([])
  const [adminRequests, setAdminRequests] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [campaigns, setCampaigns] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [stats, setStats] = useState({ totalUsers: 0, totalAdmins: 0, totalVolunteers: 0, pendingRequests: 0, activeUsers: 0, suspendedUsers: 0 })

  // Search, Filter, Pagination
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, pages: 1 })

  // Modal / Interaction states
  const [selectedVolunteer, setSelectedVolunteer] = useState(null)
  const [assigningVolunteer, setAssigningVolunteer] = useState(null)
  const [selectedCampaigns, setSelectedCampaigns] = useState([])
  const [creatingCampaign, setCreatingCampaign] = useState(false)

  // Campaign creation form
  const [campName, setCampName] = useState('')
  const [campDesc, setCampDesc] = useState('')
  const [campType, setCampType] = useState('event')
  const [campDate, setCampDate] = useState('')

  // Admin permission form
  const [editingPermissionsUser, setEditingPermissionsUser] = useState(null)
  const [tempPermissions, setTempPermissions] = useState([])

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1) }, 400)
    return () => clearTimeout(t)
  }, [searchInput])

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/admin/stats`, { headers: getAuthHeaders() })
      if (data.success) setStats(data.data)
    } catch {}
  }, [])

  const fetchVolunteers = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 15 }
      if (search) params.search = search
      if (statusFilter) params.status = statusFilter

      const { data } = await axios.get(`${API_BASE}/admin/volunteers`, {
        headers: getAuthHeaders(),
        params,
      })
      if (data.success) {
        setVolunteers(data.data)
        setPagination(data.pagination)
      }
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('Session expired. Please log in again.')
        navigate('/login?role=admin')
      }
    } finally {
      setLoading(false)
    }
  }, [page, search, statusFilter, navigate])

  const fetchAdminRequests = useCallback(async () => {
    if (adminInfo.role !== 'super-admin') return
    setLoading(true)
    try {
      const { data } = await axios.get(`${API_BASE}/admin/requests`, { headers: getAuthHeaders() })
      if (data.success) setAdminRequests(data.data)
    } catch {}
    finally { setLoading(false) }
  }, [adminInfo.role])

  const fetchAllUsers = useCallback(async () => {
    if (adminInfo.role !== 'super-admin') return
    setLoading(true)
    try {
      const { data } = await axios.get(`${API_BASE}/admin/all-users`, { headers: getAuthHeaders() })
      if (data.success) setAllUsers(data.data)
    } catch {}
    finally { setLoading(false) }
  }, [adminInfo.role])

  const fetchCampaigns = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/admin/campaigns`, { headers: getAuthHeaders() })
      if (data.success) setCampaigns(data.data)
    } catch {}
  }, [])

  const fetchAuditLogs = useCallback(async () => {
    if (adminInfo.role !== 'super-admin') return
    try {
      const { data } = await axios.get(`${API_BASE}/admin/audit-logs`, { headers: getAuthHeaders() })
      if (data.success) setAuditLogs(data.data)
    } catch {}
  }, [adminInfo.role])

  // Trigger data fetches based on tab
  useEffect(() => {
    fetchStats()
    fetchCampaigns()
    if (currentTab === 'volunteers') {
      fetchVolunteers()
    } else if (currentTab === 'admins') {
      fetchAdminRequests()
    } else if (currentTab === 'users') {
      fetchAllUsers()
    } else if (currentTab === 'auditLogs') {
      fetchAuditLogs()
    }
  }, [currentTab, fetchVolunteers, fetchAdminRequests, fetchAllUsers, fetchAuditLogs, fetchStats, fetchCampaigns])

  // Handlers
  async function updateStatus(id, status) {
    try {
      await axios.patch(`${API_BASE}/admin/volunteers/${id}/status`, { status }, { headers: getAuthHeaders() })
      toast.success(`Volunteer status set to ${status}`)
      if (selectedVolunteer && selectedVolunteer._id === id) {
        setSelectedVolunteer(prev => ({ ...prev, status }))
      }
      fetchVolunteers()
      fetchStats()
    } catch {
      toast.error('Failed to update status')
    }
  }

  async function updateVolunteerUserStatus(id, userStatus) {
    try {
      await axios.patch(`${API_BASE}/admin/volunteers/${id}/user-status`, { userStatus }, { headers: getAuthHeaders() })
      toast.success(`Volunteer status set to ${userStatus}`)
      fetchVolunteers()
    } catch {
      toast.error('Failed to update status')
    }
  }

  async function approveAdmin(id) {
    try {
      await axios.patch(`${API_BASE}/admin/requests/${id}/approve`, {}, { headers: getAuthHeaders() })
      toast.success('Admin account approved!')
      fetchAdminRequests()
      fetchStats()
    } catch {
      toast.error('Failed to approve admin account')
    }
  }

  async function rejectAdmin(id) {
    if (!window.confirm('Are you sure you want to reject this admin request?')) return
    try {
      await axios.delete(`${API_BASE}/admin/requests/${id}`, { headers: getAuthHeaders() })
      toast.success('Admin request rejected')
      fetchAdminRequests()
      fetchStats()
    } catch {
      toast.error('Failed to reject admin request')
    }
  }

  // Super Admin actions
  async function handleUserStatusChange(id, userStatus) {
    try {
      const { data } = await axios.patch(`${API_BASE}/admin/users/${id}/status`, { userStatus }, { headers: getAuthHeaders() })
      if (data.success) {
        toast.success(`User status updated to ${userStatus}`)
        fetchAllUsers()
        fetchStats()
      }
    } catch {
      toast.error('Failed to update user status.')
    }
  }

  async function handleUserDelete(id) {
    if (!window.confirm('Are you sure you want to permanently delete this user? This action is irreversible.')) return
    try {
      const { data } = await axios.delete(`${API_BASE}/admin/users/${id}`, { headers: getAuthHeaders() })
      if (data.success) {
        toast.success('User deleted successfully.')
        fetchAllUsers()
        fetchStats()
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user.')
    }
  }

  async function handleUpdatePermissions(e) {
    e.preventDefault()
    try {
      const { data } = await axios.patch(
        `${API_BASE}/admin/users/${editingPermissionsUser._id}/permissions`,
        { permissions: tempPermissions },
        { headers: getAuthHeaders() }
      )
      if (data.success) {
        toast.success('Permissions updated successfully!')
        setEditingPermissionsUser(null)
        fetchAllUsers()
      }
    } catch {
      toast.error('Failed to update permissions.')
    }
  }

  // Campaign creation
  async function handleCreateCampaign(e) {
    e.preventDefault()
    try {
      const { data } = await axios.post(
        `${API_BASE}/admin/campaigns`,
        { name: campName, description: campDesc, type: campType, date: campDate },
        { headers: getAuthHeaders() }
      )
      if (data.success) {
        toast.success('Campaign created successfully! 📢')
        setCreatingCampaign(false)
        setCampName('')
        setCampDesc('')
        setCampDate('')
        fetchCampaigns()
      }
    } catch {
      toast.error('Failed to create campaign.')
    }
  }

  // Campaign assignment
  async function handleAssignCampaigns(e) {
    e.preventDefault()
    try {
      const { data } = await axios.patch(
        `${API_BASE}/admin/volunteers/${assigningVolunteer._id}/assign`,
        { campaigns: selectedCampaigns },
        { headers: getAuthHeaders() }
      )
      if (data.success) {
        toast.success('Volunteer assigned to campaigns successfully!')
        setAssigningVolunteer(null)
        fetchVolunteers()
        fetchAllUsers()
      }
    } catch {
      toast.error('Failed to assign campaigns.')
    }
  }

  function handleLogout() {
    localStorage.removeItem('iaf_admin_token')
    localStorage.removeItem('iaf_admin_info')
    navigate('/login?role=admin')
  }

  return (
    <div className="admin-page">
      {/* Top Bar */}
      <div className="admin-topbar">
        <div className="admin-topbar-logo">
          🤝 <span>In</span>Amigos <span className="admin-badge">{adminInfo.role === 'super-admin' ? 'Super Admin' : 'Admin'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span 
            onClick={() => navigate('/')} 
            style={{ 
              fontSize: '0.8rem', 
              color: 'rgba(255,255,255,0.4)', 
              cursor: 'pointer', 
              transition: 'color 0.2s',
              textDecoration: 'underline'
            }}
            onMouseEnter={(e) => e.target.style.color = '#fff'}
            onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.4)'}
            title="Back to Home Page"
          >
            {adminInfo.email}
          </span>
          <button className="admin-logout-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </div>

      <div className="admin-main">
        {/* Tab Toggle */}
        <div className="admin-tabs-container">
          <button
            onClick={() => { setCurrentTab('volunteers'); setPage(1) }}
            className={`tab-btn ${currentTab === 'volunteers' ? 'active' : ''}`}
          >
            👥 Volunteer Requests
          </button>
          
          {adminInfo.role === 'super-admin' && (
            <>
              <button
                onClick={() => { setCurrentTab('admins'); setPage(1) }}
                className={`tab-btn ${currentTab === 'admins' ? 'active' : ''}`}
              >
                🔑 Admin Requests
              </button>
              <button
                onClick={() => { setCurrentTab('users'); setPage(1) }}
                className={`tab-btn ${currentTab === 'users' ? 'active' : ''}`}
              >
                🛡️ User Management
              </button>
              <button
                onClick={() => { setCurrentTab('auditLogs'); setPage(1) }}
                className={`tab-btn ${currentTab === 'auditLogs' ? 'active' : ''}`}
              >
                📋 Audit Logs
              </button>
            </>
          )}

          <button
            onClick={() => { setCurrentTab('campaigns'); setPage(1) }}
            className={`tab-btn ${currentTab === 'campaigns' ? 'active' : ''}`}
          >
            📢 Campaigns & Events
          </button>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{stats.totalUsers || 0}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-icon">🕐</div>
            <div className="stat-value">{stats.pendingRequests || 0}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
          <div className="stat-card approved">
            <div className="stat-icon">🟢</div>
            <div className="stat-value">{stats.activeUsers || 0}</div>
            <div className="stat-label">Active Users</div>
          </div>
          <div className="stat-card rejected">
            <div className="stat-icon">🔴</div>
            <div className="stat-value">{stats.suspendedUsers || 0}</div>
            <div className="stat-label">Suspended Users</div>
          </div>
        </div>

        {/* Dynamic Tab Content */}
        {currentTab === 'volunteers' && (
          <>
            {/* Toolbar */}
            <div className="admin-toolbar">
              <input
                type="text"
                className="admin-search"
                placeholder="🔍 Search by name, email, city…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <select
                className="admin-filter-select"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <button
                className="btn btn-primary"
                style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}
                onClick={() => fetchVolunteers()}
              >
                🔄 Refresh
              </button>
            </div>

            {/* Table */}
            <div className="table-wrap">
              {loading ? (
                <div className="loading-spinner"><div className="spinner" /></div>
              ) : volunteers.length === 0 ? (
                <div className="no-data">
                  <div className="no-data-icon">📋</div>
                  <p>No volunteers found</p>
                </div>
              ) : (
                <table className="volunteer-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Location</th>
                      <th>Causes</th>
                      <th>Registered</th>
                      <th>Status</th>
                      <th>Access Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {volunteers.map((v) => (
                      <tr key={v._id} style={{ cursor: 'pointer' }} onClick={() => setSelectedVolunteer(v)}>
                        <td>
                          <div className="vol-name">{v.fullName}</div>
                          <div className="vol-email">{v.email}</div>
                        </td>
                        <td>{v.phone}</td>
                        <td>{v.city}, {v.state}</td>
                        <td>
                          <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
                            {v.causeAreas?.slice(0, 2).join(', ')}
                            {v.causeAreas?.length > 2 && ` +${v.causeAreas.length - 2}`}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)' }}>
                            {new Date(v.registeredAt).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short', year: '2-digit'
                            })}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${v.status}`}>
                            {STATUS_LABELS[v.status]}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${v.userStatus || 'active'}`}>
                            {USER_STATUS_LABELS[v.userStatus || 'active']}
                          </span>
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <select
                              className="action-select"
                              value={v.status}
                              onChange={(e) => updateStatus(v._id, e.target.value)}
                            >
                              <option value="pending">Pending</option>
                              <option value="approved">Approve</option>
                              <option value="rejected">Reject</option>
                            </select>

                            <button
                              className="btn btn-secondary"
                              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                              onClick={() => {
                                setAssigningVolunteer(v)
                                setSelectedCampaigns(v.assignedCampaigns || [])
                              }}
                            >
                              📅 Assign
                            </button>

                            <select
                              className="action-select"
                              value={v.userStatus || 'active'}
                              onChange={(e) => updateVolunteerUserStatus(v._id, e.target.value)}
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {currentTab === 'admins' && adminInfo.role === 'super-admin' && (
          <div className="table-wrap">
            {loading ? (
              <div className="loading-spinner"><div className="spinner" /></div>
            ) : adminRequests.length === 0 ? (
              <div className="no-data">
                <div className="no-data-icon">🔑</div>
                <p>No pending admin registration requests</p>
              </div>
            ) : (
              <table className="volunteer-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email Address</th>
                    <th>Role</th>
                    <th>Registered At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminRequests.map((req) => (
                    <tr key={req._id}>
                      <td><div className="vol-name">{req.name}</div></td>
                      <td>{req.email}</td>
                      <td><span className="admin-badge">Admin</span></td>
                      <td>
                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)' }}>
                          {new Date(req.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: '2-digit'
                          })}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => approveAdmin(req._id)}
                            className="btn btn-success"
                            style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', cursor: 'pointer' }}
                          >
                            ✓ Approve
                          </button>
                          <button
                            onClick={() => rejectAdmin(req._id)}
                            className="btn btn-secondary"
                            style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderColor: 'var(--clr-error)', color: 'var(--clr-error)', cursor: 'pointer' }}
                          >
                            ✕ Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {currentTab === 'users' && adminInfo.role === 'super-admin' && (
          <div className="table-wrap">
            <table className="volunteer-table">
              <thead>
                <tr>
                  <th>Name/Email</th>
                  <th>Type</th>
                  <th>Account Status</th>
                  <th>Permissions</th>
                  <th>Change Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="vol-name">{u.name || u.fullName}</div>
                      <div className="vol-email">{u.email}</div>
                    </td>
                    <td>
                      <span className={`admin-badge ${u.userType}`}>
                        {u.role === 'super-admin' ? '👑 Super Admin' : u.userType.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${u.userStatus || 'active'}`}>
                        {USER_STATUS_LABELS[u.userStatus || 'active']}
                      </span>
                    </td>
                    <td>
                      {u.userType === 'admin' && u.role !== 'super-admin' ? (
                        <span style={{ fontSize: '0.8rem', color: '#b0b5cc' }}>
                          {u.permissions?.join(', ') || 'None'}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)' }}>N/A</span>
                      )}
                    </td>
                    <td>
                      {u.role !== 'super-admin' ? (
                        <select
                          className="action-select"
                          value={u.userStatus || 'active'}
                          onChange={(e) => handleUserStatusChange(u._id, e.target.value)}
                        >
                          <option value="active">Active</option>
                          <option value="suspended">Suspend</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)' }}>Bypassed</span>
                      )}
                    </td>
                    <td>
                      {u.role !== 'super-admin' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {u.userType === 'admin' && (
                            <button
                              className="btn btn-primary"
                              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                              onClick={() => {
                                setEditingPermissionsUser(u)
                                setTempPermissions(u.permissions || [])
                              }}
                            >
                              🔑 Permissions
                            </button>
                          )}
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderColor: 'var(--clr-error)', color: 'var(--clr-error)' }}
                            onClick={() => handleUserDelete(u._id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {currentTab === 'auditLogs' && adminInfo.role === 'super-admin' && (
          <div className="table-wrap">
            <table className="volunteer-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Performed By</th>
                  <th>Action</th>
                  <th>Target User</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <span style={{ fontSize: '0.8rem', color: '#b0b5cc' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </td>
                    <td>{log.performedBy}</td>
                    <td>
                      <span className={`status-tag ${log.action}`} style={{ fontSize: '0.75rem', textTransform: 'uppercase', padding: '0.2rem 0.5rem', borderRadius: '4px', background: 'rgba(255,255,255,0.05)' }}>
                        {log.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td>{log.targetUser} ({log.targetType})</td>
                    <td><span style={{ fontSize: '0.85rem', color: '#a0a5c0' }}>{log.details}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {currentTab === 'campaigns' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h4>📢 Active Events & Campaigns</h4>
              {adminInfo.role === 'super-admin' && (
                <button className="btn btn-primary" onClick={() => setCreatingCampaign(true)}>
                  ➕ Create Campaign
                </button>
              )}
            </div>

            <div className="campaigns-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {campaigns.length === 0 ? (
                <p style={{ color: 'rgba(255,255,255,0.4)', gridColumn: '1/-1', textAlign: 'center' }}>No campaigns created yet.</p>
              ) : (
                campaigns.map((c) => (
                  <div key={c._id} className="vol-card" style={{ padding: '1.5rem', background: '#181b2a', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span className={`type-tag ${c.type}`} style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                        {c.type}
                      </span>
                      <span className={`status-tag ${c.status}`} style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                        {c.status}
                      </span>
                    </div>
                    <h5 style={{ fontSize: '1.1rem', margin: '0.5rem 0', fontWeight: 700 }}>{c.name}</h5>
                    <p style={{ fontSize: '0.85rem', color: '#a0a5c0', minHeight: '60px', margin: '0 0 1rem 0', lineHeight: '1.4' }}>{c.description}</p>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.75rem' }}>
                      📅 Date: {new Date(c.date).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Volunteer Details Modal */}
      {selectedVolunteer && (
        <div className="modal-overlay" onClick={() => setSelectedVolunteer(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Volunteer Application Request</h3>
              <button className="close-btn" onClick={() => setSelectedVolunteer(null)}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="modal-section">
                <h4>👤 Personal Details</h4>
                <div className="modal-grid">
                  <div><strong>Full Name:</strong> {selectedVolunteer.fullName}</div>
                  <div><strong>Email:</strong> {selectedVolunteer.email}</div>
                  <div><strong>Phone:</strong> {selectedVolunteer.phone}</div>
                  <div><strong>DOB:</strong> {new Date(selectedVolunteer.dob).toLocaleDateString()}</div>
                  <div><strong>Gender:</strong> {selectedVolunteer.gender}</div>
                  {selectedVolunteer.occupation && <div><strong>Occupation:</strong> {selectedVolunteer.occupation}</div>}
                </div>
              </div>

              <div className="modal-section">
                <h4>📍 Location & Availability</h4>
                <div className="modal-grid">
                  <div><strong>City:</strong> {selectedVolunteer.city}</div>
                  <div><strong>State:</strong> {selectedVolunteer.state}</div>
                  <div><strong>Pin Code:</strong> {selectedVolunteer.pinCode}</div>
                  <div><strong>Hours/Week:</strong> {selectedVolunteer.hoursPerWeek} hours</div>
                  <div className="full-width"><strong>Availability:</strong> {selectedVolunteer.availability?.join(', ')}</div>
                </div>
              </div>

              {/* Section 3: Cause Areas & Skills */}
              <div className="modal-section">
                <h4>🌟 Cause Areas & Skills</h4>
                <div className="modal-grid">
                  <div className="full-width"><strong>Interested Causes:</strong> {selectedVolunteer.causeAreas?.join(', ')}</div>
                  <div className="full-width"><strong>Languages:</strong> {selectedVolunteer.languages?.join(', ')}</div>
                  {selectedVolunteer.skills?.length > 0 && (
                    <div className="full-width"><strong>Skills:</strong> {selectedVolunteer.skills?.join(', ')}</div>
                  )}
                </div>
              </div>

              {/* Section 4: Completed Tasks */}
              <div className="modal-section">
                <h4>✅ Tasks Performed by Volunteer</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {!selectedVolunteer.completedTasks || selectedVolunteer.completedTasks.length === 0 ? (
                    <p style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.4)', margin: 0 }}>
                      No tasks logged by this volunteer yet.
                    </p>
                  ) : (
                    selectedVolunteer.completedTasks.map((task, idx) => (
                      <div 
                        key={idx} 
                        style={{ 
                          fontSize: '0.85rem', 
                          background: 'rgba(255,255,255,0.03)', 
                          border: '1px solid rgba(255,255,255,0.05)', 
                          padding: '0.6rem 0.8rem', 
                          borderRadius: '6px',
                          color: '#e0e4f0'
                        }}
                      >
                        ✔️ {task}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <span className={`status-badge ${selectedVolunteer.status}`} style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
                Status: {STATUS_LABELS[selectedVolunteer.status]}
              </span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => updateStatus(selectedVolunteer._id, 'approved')}
                  className="btn btn-success"
                  disabled={selectedVolunteer.status === 'approved'}
                >
                  ✓ Approve Access
                </button>
                <button
                  onClick={() => updateStatus(selectedVolunteer._id, 'rejected')}
                  className="btn btn-secondary"
                  style={{ borderColor: 'var(--clr-error)', color: 'var(--clr-error)' }}
                  disabled={selectedVolunteer.status === 'rejected'}
                >
                  ✕ Reject Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Campaigns Modal */}
      {assigningVolunteer && (
        <div className="modal-overlay" onClick={() => setAssigningVolunteer(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>Assign Volunteer to Campaigns</h3>
              <button className="close-btn" onClick={() => setAssigningVolunteer(null)}>✕</button>
            </div>
            
            <form onSubmit={handleAssignCampaigns} className="modal-body">
              <p style={{ fontSize: '0.9rem', color: '#b0b5cc', marginBottom: '1rem' }}>
                Assigning <strong>{assigningVolunteer.fullName}</strong> to campaigns/activities:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '200px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {campaigns.map((c) => (
                  <label key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedCampaigns.includes(c._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedCampaigns([...selectedCampaigns, c._id])
                        } else {
                          setSelectedCampaigns(selectedCampaigns.filter(id => id !== c._id))
                        }
                      }}
                    />
                    <span>{c.name} ({c.type})</span>
                  </label>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Assignments
                </button>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setAssigningVolunteer(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Campaign Modal */}
      {creatingCampaign && (
        <div className="modal-overlay" onClick={() => setCreatingCampaign(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>Create New Event/Campaign</h3>
              <button className="close-btn" onClick={() => setCreatingCampaign(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateCampaign} className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.75rem', color: '#8c93a9', fontWeight: 600 }}>Campaign Name</label>
                <input
                  type="text"
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  style={{ background: '#181b2a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.55rem', color: '#fff' }}
                  required
                />
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.75rem', color: '#8c93a9', fontWeight: 600 }}>Description</label>
                <textarea
                  value={campDesc}
                  onChange={(e) => setCampDesc(e.target.value)}
                  style={{ background: '#181b2a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.55rem', color: '#fff', minHeight: '80px', fontFamily: 'inherit' }}
                  required
                />
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.75rem', color: '#8c93a9', fontWeight: 600 }}>Type</label>
                <select
                  value={campType}
                  onChange={(e) => setCampType(e.target.value)}
                  style={{ background: '#181b2a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.55rem', color: '#fff' }}
                >
                  <option value="event">Event</option>
                  <option value="campaign">Campaign</option>
                  <option value="fundraiser">Fundraiser</option>
                </select>
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.75rem', color: '#8c93a9', fontWeight: 600 }}>Date</label>
                <input
                  type="date"
                  value={campDate}
                  onChange={(e) => setCampDate(e.target.value)}
                  style={{ background: '#181b2a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.55rem', color: '#fff' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Create
                </button>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setCreatingCampaign(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Permissions Modal */}
      {editingPermissionsUser && (
        <div className="modal-overlay" onClick={() => setEditingPermissionsUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>Manage Admin Permissions</h3>
              <button className="close-btn" onClick={() => setEditingPermissionsUser(null)}>✕</button>
            </div>
            
            <form onSubmit={handleUpdatePermissions} className="modal-body">
              <p style={{ fontSize: '0.9rem', color: '#b0b5cc', marginBottom: '1rem' }}>
                Updating permissions for <strong>{editingPermissionsUser.name}</strong>:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {['manage_volunteers', 'assign_campaigns', 'create_campaigns'].map((perm) => (
                  <label key={perm} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={tempPermissions.includes(perm)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setTempPermissions([...tempPermissions, perm])
                        } else {
                          setTempPermissions(tempPermissions.filter(p => p !== perm))
                        }
                      }}
                    />
                    <span>{perm.replace('_', ' ').toUpperCase()}</span>
                  </label>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Permissions
                </button>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setEditingPermissionsUser(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
