/** Step 1 — Personal Information */
export default function Step1Personal({ data, onChange, errors }) {
  const genders = ['Male', 'Female', 'Non-binary', 'Prefer not to say']

  return (
    <div>
      <h2 className="step-title">👤 Personal Information</h2>
      <p className="step-subtitle">Tell us a little about yourself so we can get to know you.</p>

      <div className="form-grid form-grid-2">
        {/* Full Name */}
        <div className="form-group full">
          <label className="form-label" htmlFor="fullName">
            Full Name <span className="required">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            className={`form-input ${errors.fullName ? 'error' : ''}`}
            placeholder="e.g. Priya Sharma"
            value={data.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            autoComplete="name"
          />
          {errors.fullName && <span className="field-error">⚠ {errors.fullName}</span>}
        </div>

        {/* Email */}
        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Email Address <span className="required">*</span>
          </label>
          <input
            id="email"
            type="email"
            className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder="you@example.com"
            value={data.email}
            onChange={(e) => onChange('email', e.target.value)}
            autoComplete="email"
          />
          {errors.email && <span className="field-error">⚠ {errors.email}</span>}
        </div>

        {/* Password */}
        <div className="form-group">
          <label className="form-label" htmlFor="password">
            Choose Password <span className="required">*</span>
          </label>
          <input
            id="password"
            type="password"
            className={`form-input ${errors.password ? 'error' : ''}`}
            placeholder="Min 6 characters"
            value={data.password}
            onChange={(e) => onChange('password', e.target.value)}
            autoComplete="new-password"
          />
          {errors.password && <span className="field-error">⚠ {errors.password}</span>}
        </div>

        {/* Phone */}
        <div className="form-group">
          <label className="form-label" htmlFor="phone">
            Phone Number <span className="required">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            className={`form-input ${errors.phone ? 'error' : ''}`}
            placeholder="10-digit mobile number"
            value={data.phone}
            onChange={(e) => onChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
            autoComplete="tel"
          />
          {errors.phone && <span className="field-error">⚠ {errors.phone}</span>}
          <span className="field-hint">Indian mobile number only</span>
        </div>

        {/* DOB */}
        <div className="form-group">
          <label className="form-label" htmlFor="dob">
            Date of Birth <span className="required">*</span>
          </label>
          <input
            id="dob"
            type="date"
            className={`form-input ${errors.dob ? 'error' : ''}`}
            value={data.dob}
            max={new Date(Date.now() - 365 * 24 * 60 * 60 * 1000 * 14).toISOString().split('T')[0]}
            onChange={(e) => onChange('dob', e.target.value)}
          />
          {errors.dob && <span className="field-error">⚠ {errors.dob}</span>}
        </div>

        {/* Gender */}
        <div className="form-group full">
          <label className="form-label">
            Gender <span className="required">*</span>
          </label>
          <div className="radio-group">
            {genders.map((g) => (
              <label key={g} className={`radio-chip ${data.gender === g ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="gender"
                  value={g}
                  checked={data.gender === g}
                  onChange={() => onChange('gender', g)}
                />
                {g}
              </label>
            ))}
          </div>
          {errors.gender && <span className="field-error">⚠ {errors.gender}</span>}
        </div>
      </div>
    </div>
  )
}
