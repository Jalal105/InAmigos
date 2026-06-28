import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Home from './pages/Home'
import VolunteerPage from './pages/VolunteerPage'
import Login from './pages/Login'
import AdminSignup from './pages/AdminSignup'
import AdminDashboard from './pages/AdminDashboard'

import VolunteerDashboard from './pages/VolunteerDashboard'

function AdminRoute({ children }) {
  const token = localStorage.getItem('iaf_admin_token')
  return token ? children : <Navigate to="/login?role=admin" replace />
}

function VolunteerRoute({ children }) {
  const token = localStorage.getItem('iaf_volunteer_token')
  return token ? children : <Navigate to="/login?role=volunteer" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#1A1A2E',
            color: '#E8E8F0',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            fontFamily: "'Inter', sans-serif",
          },
          success: { iconTheme: { primary: '#0A7B6C', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#E85D07', secondary: '#fff' } },
        }}
      />
      <Routes>
        {/* Full main website */}
        <Route path="/" element={<Home />} />

        {/* Standalone volunteer registration page */}
        <Route path="/volunteer" element={<VolunteerPage />} />
        <Route path="/volunteer/dashboard" element={<VolunteerRoute><VolunteerDashboard /></VolunteerRoute>} />
        
        {/* Unified Login */}
        <Route path="/login" element={<Login />} />

        {/* Admin */}
        <Route path="/admin/signup" element={<AdminSignup />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
