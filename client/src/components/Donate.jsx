export default function Donate() {
  return (
    <section className="donate" id="donate">
      <div className="container">
        <div className="donate-grid">
          <div className="donate-content reveal-left">
            <span className="section-label">Make a Difference</span>
            <h2 className="section-title">Your Generosity Changes Lives</h2>
            <p className="section-desc">
              Reaching different areas, understanding what truly works, and improving every step.
              Your support helps us make a real difference on the ground — donate and be part of the change.
            </p>

            <div className="donate-features">
              {[
                { icon: '🔒', title: '100% Secure',   desc: 'All payments are encrypted and secure' },
                { icon: '📋', title: 'Tax Benefits',   desc: 'Eligible for 80G tax deduction' },
                { icon: '📊', title: 'Transparent',    desc: 'Track how your donation is used' },
                { icon: '💌', title: 'Impact Reports', desc: 'Regular updates on our work' },
              ].map((f) => (
                <div className="donate-feature" key={f.title}>
                  <div className="feature-icon" aria-hidden="true">{f.icon}</div>
                  <div className="feature-text">
                    <h4>{f.title}</h4>
                    <p>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="donate-visual reveal-right">
            <div className="qr-card">
              <h4>Scan to Donate</h4>
              <p className="qr-sub">Use any UPI app to scan &amp; contribute</p>
              <img
                src="/images/donate-qr.png"
                alt="QR Code for donating to InAmigos Foundation via UPI"
                loading="lazy"
              />
              <div className="trust-badges">
                <span className="trust-badge">✅ Verified NGO</span>
                <span className="trust-badge">🛡️ Secure Payment</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
