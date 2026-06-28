export default function About() {
  return (
    <section className="about" id="about">
      <div className="container">
        <div className="about-grid">
          <div className="about-image reveal-left">
            <img
              src="/images/children-education.png"
              alt="InAmigos Foundation volunteers educating children in rural India"
              loading="lazy"
            />
            <div className="about-floating-card">
              <div className="icon-circle" aria-hidden="true">🤝</div>
              <div>
                <div className="card-text">Serve With Purpose</div>
                <div className="card-sub">Our guiding principle</div>
              </div>
            </div>
          </div>

          <div className="about-text reveal-right">
            <span className="section-label">About Us</span>
            <h2 className="section-title">Uniting Minds,<br />Transforming Lives</h2>
            <p className="section-desc">
              InAmigos Foundation (IAF) is a registered non-profit organization committed to
              uplifting underprivileged communities. We believe that every act of compassion
              creates a ripple of change — from educating children to planting trees,
              rescuing animals to caring for the elderly.
            </p>
            <p className="section-desc" style={{ marginTop: '1rem' }}>
              We reach different areas, understand what truly works, and improve every step.
              Your support helps us make a real difference on the ground.
            </p>

            <div className="values-list stagger">
              {[
                { icon: '📚', label: 'Education for All' },
                { icon: '🌳', label: 'Environmental Care' },
                { icon: '🐾', label: 'Animal Welfare' },
                { icon: '🧣', label: 'Elder Support' },
                { icon: '💪', label: 'Women Empowerment' },
                { icon: '🚀', label: 'Skill Development' },
              ].map((v) => (
                <div key={v.label} className="value-item">
                  <span className="value-icon" aria-hidden="true">{v.icon}</span>
                  <span>{v.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
