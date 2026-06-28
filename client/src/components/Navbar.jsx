import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const NAV_LINKS = [
  { href: '#home',     label: 'Home' },
  { href: '#about',    label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#impact',   label: 'Impact' },
  { href: '#donate',   label: 'Donate' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const location = useLocation()
  const isHome = location.pathname === '/'

  const [adminInfo, setAdminInfo] = useState(null)
  const [volunteerInfo, setVolunteerInfo] = useState(null)

  useEffect(() => {
    const admin = localStorage.getItem('iaf_admin_info')
    const volunteer = localStorage.getItem('iaf_volunteer_info')
    if (admin) setAdminInfo(JSON.parse(admin))
    if (volunteer) setVolunteerInfo(JSON.parse(volunteer))
  }, [location])

  function handleLogout() {
    localStorage.removeItem('iaf_admin_token')
    localStorage.removeItem('iaf_admin_info')
    localStorage.removeItem('iaf_volunteer_token')
    localStorage.removeItem('iaf_volunteer_info')
    setAdminInfo(null)
    setVolunteerInfo(null)
    window.location.reload()
  }

  // Scroll effect
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 50)

      // Active section detection
      const sections = document.querySelectorAll('section[id]')
      const scrollPos = window.scrollY + 150
      sections.forEach((s) => {
        if (scrollPos >= s.offsetTop && scrollPos < s.offsetTop + s.offsetHeight) {
          setActiveSection(s.id)
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menu on resize
  useEffect(() => {
    function onResize() { if (window.innerWidth > 768) setMenuOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Close on Escape
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Lock body when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  function handleAnchorClick(e, href) {
    if (!isHome) return // let link navigate normally
    e.preventDefault()
    const el = document.querySelector(href)
    if (el) {
      const navH = 72
      window.scrollTo({ top: el.offsetTop - navH, behavior: 'smooth' })
    }
    setMenuOpen(false)
  }

  return (
    <>
      <nav
        className={`navbar ${scrolled ? 'scrolled' : ''}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="container">
          <div className="nav-inner">
            {/* Logo */}
            <Link to="/" className="nav-logo" aria-label="InAmigos Foundation Home">
              <img src="/images/InAmigos logo.jpg" alt="InAmigos Foundation Logo" />
              <span><span className="accent">In</span>Amigos</span>
            </Link>

            {/* Desktop links */}
            <ul className={`nav-links ${menuOpen ? 'open' : ''}`} id="navLinks" role="menubar">
              {NAV_LINKS.map((l) => (
                <li key={l.href} role="none">
                  {isHome ? (
                    <a
                      href={l.href}
                      role="menuitem"
                      className={activeSection === l.href.slice(1) ? 'active' : ''}
                      onClick={(e) => handleAnchorClick(e, l.href)}
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link to={`/${l.href}`}>{l.label}</Link>
                  )}
                </li>
              ))}
              {/* Mobile only actions inside menu */}
              {menuOpen && (
                <li className="mobile-only" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {adminInfo || volunteerInfo ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--clr-text-secondary)', padding: '0 0.5rem' }}>
                        Logged in: <strong>{adminInfo ? adminInfo.email : volunteerInfo.email}</strong>
                        {adminInfo ? (
                          <Link to="/admin" className="admin-badge" style={{ marginLeft: '5px', verticalAlign: 'middle', textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
                            Admin
                          </Link>
                        ) : (
                          <span className="admin-badge" style={{ marginLeft: '5px', verticalAlign: 'middle' }}>
                            Volunteer
                          </span>
                        )}
                      </span>
                      {adminInfo ? (
                        <Link to="/admin" className="btn-nav-volunteer" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setMenuOpen(false)}>
                          ⚙️ Admin Panel
                        </Link>
                      ) : (
                        <Link to="/volunteer/dashboard" className="btn-nav-volunteer" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setMenuOpen(false)}>
                          🤝 Volunteer Portal
                        </Link>
                      )}
                      <button onClick={handleLogout} className="btn-nav-volunteer" style={{ width: '100%', justifyContent: 'center' }}>
                        🚪 Logout
                      </button>
                    </div>
                  ) : (
                    <>
                      <Link to="/volunteer" className="btn-nav-volunteer" onClick={() => setMenuOpen(false)}>
                        🤝 Volunteer Signup
                      </Link>
                      <Link to="/login" className="btn-nav-volunteer" onClick={() => setMenuOpen(false)}>
                        🔑 Login Portal
                      </Link>
                      <a href="#donate" className="btn-nav-donate" onClick={(e) => { handleAnchorClick(e, '#donate'); setMenuOpen(false) }}>
                        ❤️ Donate
                      </a>
                    </>
                  )}
                </li>
              )}
            </ul>

            {/* Desktop actions */}
            <div className="nav-actions desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {adminInfo || volunteerInfo ? (
                <>
                  <span style={{ fontSize: '0.85rem', color: 'var(--clr-text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <strong>{adminInfo ? adminInfo.email : volunteerInfo.email}</strong>
                    {adminInfo ? (
                      <Link to="/admin" className="admin-badge" style={{ textDecoration: 'none' }}>
                        Admin
                      </Link>
                    ) : (
                      <span className="admin-badge">
                        Volunteer
                      </span>
                    )}
                  </span>
                  {adminInfo ? (
                    <Link to="/admin" className="btn-nav-volunteer" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                      ⚙️ Admin Panel
                    </Link>
                  ) : (
                    <Link to="/volunteer/dashboard" className="btn-nav-volunteer" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                      🤝 Volunteer Portal
                    </Link>
                  )}
                  <button onClick={handleLogout} className="btn-nav-volunteer" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                    🚪 Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/volunteer" className="btn-nav-volunteer">🤝 Volunteer</Link>
                  <a
                    href={isHome ? '#donate' : '/#donate'}
                    className="btn-nav-donate"
                    onClick={isHome ? (e) => handleAnchorClick(e, '#donate') : undefined}
                  >
                    ❤️ Donate
                  </a>
                  <Link 
                    to="/login" 
                    style={{ 
                      fontSize: '0.85rem', 
                      color: 'var(--clr-text-secondary)', 
                      fontWeight: 600, 
                      marginLeft: '1.25rem',
                      padding: '0.45rem 1.1rem',
                      borderRadius: 'var(--radius-full)',
                      border: '1.5px solid var(--clr-border)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--clr-primary)';
                      e.currentTarget.style.color = 'var(--clr-primary)';
                      e.currentTarget.style.transform = 'translateY(-1.5px)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--clr-border)';
                      e.currentTarget.style.color = 'var(--clr-text-secondary)';
                      e.currentTarget.style.transform = 'none';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    🔑 Login
                  </Link>
                </>
              )}
            </div>

            {/* Hamburger */}
            <button
              className={`nav-toggle ${menuOpen ? 'active' : ''}`}
              id="navToggle"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      {/* Overlay */}
      <div
        className={`nav-overlay ${menuOpen ? 'active' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
    </>
  )
}
