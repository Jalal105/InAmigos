import { Link } from 'react-router-dom'

export default function VolunteerCTA() {
  return (
    <section className="volunteer-cta" id="volunteer">
      <div className="container">
        <div className="volunteer-cta-inner reveal">
          <div className="volunteer-cta-text">
            <span className="section-label" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
              Get Involved
            </span>
            <h2>Ready to Make a Real Difference?</h2>
            <p className="section-desc">
              Join 50+ volunteers who give their time, skills, and heart to transform lives across
              education, environment, animal welfare, and elder care.
            </p>
          </div>
          <div className="volunteer-cta-actions">
            <Link to="/volunteer" className="btn btn-white">
              🤝 Become a Volunteer
            </Link>
            <a href="#projects" className="btn btn-glass">
              Explore Projects →
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
