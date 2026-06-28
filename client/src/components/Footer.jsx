import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer" id="footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <img src="/images/InAmigos logo.jpg" alt="InAmigos Foundation Logo" />
              InAmigos Foundation
            </div>
            <p>
              A registered non-profit organization dedicated to empowering communities
              through education, environment, animal welfare, and elder care.
            </p>
            <div className="footer-socials">
              <a href="https://www.instagram.com/inamigos/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">📷</a>
              <a href="https://www.facebook.com/InAmigos" target="_blank" rel="noopener noreferrer" aria-label="Facebook">📘</a>
              <a href="https://www.linkedin.com/company/inamigos-foundation" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">💼</a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#projects">Projects</a>
            <a href="#impact">Impact</a>
            <a href="#donate">Donate</a>
          </div>

          {/* Projects */}
          <div className="footer-col">
            <h4>Our Projects</h4>
            <a href="#project-bachpanshala">Project Bachpanshala</a>
            <a href="#project-prakriti">Project Prakriti</a>
            <a href="#project-jeev">Project JEEV</a>
            <a href="#project-seva">Project SEVA</a>
            <a href="#project-udaan">Women Empowerment</a>
            <a href="#project-vikas">Project Vikas</a>
          </div>

          {/* Get Involved */}
          <div className="footer-col">
            <h4>Get Involved</h4>
            <a href="#donate">Donate</a>
            <Link to="/volunteer">Volunteer</Link>
            <a href="https://inamigosfoundation.org.in" target="_blank" rel="noopener noreferrer">Partner With Us</a>
            <a href="https://inamigosfoundation.org.in" target="_blank" rel="noopener noreferrer">Contact</a>
            <a href="/admin/login">Admin Login</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 InAmigos Foundation. All rights reserved.</p>
          <div>
            <a href="https://inamigosfoundation.org.in">Privacy Policy</a>
            {' · '}
            <a href="https://inamigosfoundation.org.in">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
