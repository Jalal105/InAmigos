/** Step 4 — Commitment & Declaration */
const HEARD_FROM_OPTIONS = [
  'Social Media', 'Friend / Family', 'Website', 'Event', 'News / Media', 'Other'
]

export default function Step4Commitment({ data, onChange, errors, isSubmitting }) {
  return (
    <div>
      <h2 className="step-title">🤝 Commitment & Declaration</h2>
      <p className="step-subtitle">
        Almost there! Help us understand your motivation and provide an emergency contact.
      </p>

      <div className="form-grid form-grid-2">
        {/* Emergency Contact Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="emergencyName">
            Emergency Contact Name <span className="required">*</span>
          </label>
          <input
            id="emergencyName"
            type="text"
            className={`form-input ${errors.emergencyName ? 'error' : ''}`}
            placeholder="Full name of contact person"
            value={data.emergencyName}
            onChange={(e) => onChange('emergencyName', e.target.value)}
          />
          {errors.emergencyName && <span className="field-error">⚠ {errors.emergencyName}</span>}
        </div>

        {/* Emergency Contact Phone */}
        <div className="form-group">
          <label className="form-label" htmlFor="emergencyPhone">
            Emergency Contact Phone <span className="required">*</span>
          </label>
          <input
            id="emergencyPhone"
            type="tel"
            className={`form-input ${errors.emergencyPhone ? 'error' : ''}`}
            placeholder="10-digit mobile number"
            value={data.emergencyPhone}
            onChange={(e) => onChange('emergencyPhone', e.target.value.replace(/\D/g, '').slice(0, 10))}
          />
          {errors.emergencyPhone && <span className="field-error">⚠ {errors.emergencyPhone}</span>}
        </div>

        {/* Motivation */}
        <div className="form-group full">
          <label className="form-label" htmlFor="motivation">
            Why do you want to volunteer with InAmigos?
          </label>
          <textarea
            id="motivation"
            className="form-textarea"
            placeholder="Share your motivation, values, and what you hope to contribute…"
            value={data.motivation}
            onChange={(e) => onChange('motivation', e.target.value)}
            rows={4}
          />
        </div>

        {/* How did you hear */}
        <div className="form-group full">
          <label className="form-label" htmlFor="heardFrom">How did you hear about us?</label>
          <select
            id="heardFrom"
            className="form-select"
            value={data.heardFrom}
            onChange={(e) => onChange('heardFrom', e.target.value)}
          >
            <option value="">Select an option…</option>
            {HEARD_FROM_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>

        {/* Terms */}
        <div className="form-group full">
          <label className="checkbox-row" htmlFor="agreedTerms">
            <input
              id="agreedTerms"
              type="checkbox"
              checked={data.agreedTerms}
              onChange={(e) => onChange('agreedTerms', e.target.checked)}
            />
            <label htmlFor="agreedTerms">
              I agree to the{' '}
              <a href="https://inamigosfoundation.org.in" target="_blank" rel="noopener noreferrer">
                Terms &amp; Conditions
              </a>{' '}
              and confirm that all information provided is accurate.{' '}
              <span className="required">*</span>
            </label>
          </label>
          {errors.agreedTerms && <span className="field-error">⚠ {errors.agreedTerms}</span>}
        </div>

        {/* Code of Conduct */}
        <div className="form-group full">
          <label className="checkbox-row" htmlFor="agreedConduct">
            <input
              id="agreedConduct"
              type="checkbox"
              checked={data.agreedConduct}
              onChange={(e) => onChange('agreedConduct', e.target.checked)}
            />
            <label htmlFor="agreedConduct">
              I agree to abide by the InAmigos Foundation{' '}
              <a href="https://inamigosfoundation.org.in" target="_blank" rel="noopener noreferrer">
                Code of Conduct
              </a>{' '}
              and will represent the organization with integrity.{' '}
              <span className="required">*</span>
            </label>
          </label>
          {errors.agreedConduct && <span className="field-error">⚠ {errors.agreedConduct}</span>}
        </div>
      </div>

      {isSubmitting && (
        <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--clr-text-secondary)', fontSize: '0.9rem' }}>
          <div className="spinner" style={{ margin: '0 auto 0.75rem', width: 32, height: 32, border: '3px solid rgba(232,93,7,0.2)', borderTopColor: 'var(--clr-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Submitting your registration…
        </div>
      )}
    </div>
  )
}
