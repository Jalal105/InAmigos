/** Step 2 — Location & Availability */

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
  'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu',
  'Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'
]

const AVAILABILITY_OPTIONS = ['Weekdays', 'Weekends', 'Both']

export default function Step2Location({ data, onChange, errors }) {
  function toggleAvailability(option) {
    const current = data.availability || []
    if (current.includes(option)) {
      onChange('availability', current.filter((a) => a !== option))
    } else {
      onChange('availability', [...current, option])
    }
  }

  return (
    <div>
      <h2 className="step-title">📍 Location & Availability</h2>
      <p className="step-subtitle">Let us know where you're based and when you can contribute.</p>

      <div className="form-grid form-grid-2">
        {/* City */}
        <div className="form-group">
          <label className="form-label" htmlFor="city">
            City / District <span className="required">*</span>
          </label>
          <input
            id="city"
            type="text"
            className={`form-input ${errors.city ? 'error' : ''}`}
            placeholder="e.g. Jaipur"
            value={data.city}
            onChange={(e) => onChange('city', e.target.value)}
          />
          {errors.city && <span className="field-error">⚠ {errors.city}</span>}
        </div>

        {/* State */}
        <div className="form-group">
          <label className="form-label" htmlFor="state">
            State <span className="required">*</span>
          </label>
          <select
            id="state"
            className={`form-select ${errors.state ? 'error' : ''}`}
            value={data.state}
            onChange={(e) => onChange('state', e.target.value)}
          >
            <option value="">Select state…</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {errors.state && <span className="field-error">⚠ {errors.state}</span>}
        </div>

        {/* Pin Code */}
        <div className="form-group">
          <label className="form-label" htmlFor="pinCode">
            Pin Code <span className="required">*</span>
          </label>
          <input
            id="pinCode"
            type="text"
            className={`form-input ${errors.pinCode ? 'error' : ''}`}
            placeholder="6-digit pin code"
            value={data.pinCode}
            onChange={(e) => onChange('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))}
            maxLength={6}
          />
          {errors.pinCode && <span className="field-error">⚠ {errors.pinCode}</span>}
        </div>

        {/* Hours per week */}
        <div className="form-group">
          <label className="form-label" htmlFor="hoursPerWeek">
            Hours Available / Week <span className="required">*</span>
          </label>
          <input
            id="hoursPerWeek"
            type="number"
            className={`form-input ${errors.hoursPerWeek ? 'error' : ''}`}
            placeholder="e.g. 5"
            min={1}
            max={40}
            value={data.hoursPerWeek}
            onChange={(e) => onChange('hoursPerWeek', e.target.value)}
          />
          {errors.hoursPerWeek && <span className="field-error">⚠ {errors.hoursPerWeek}</span>}
          <span className="field-hint">Between 1 and 40 hours</span>
        </div>

        {/* Availability */}
        <div className="form-group full">
          <label className="form-label">
            Availability <span className="required">*</span>
          </label>
          <div className="check-group">
            {AVAILABILITY_OPTIONS.map((opt) => (
              <label
                key={opt}
                className={`check-chip ${(data.availability || []).includes(opt) ? 'selected' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={(data.availability || []).includes(opt)}
                  onChange={() => toggleAvailability(opt)}
                />
                {opt === 'Weekdays' ? '🗓 Weekdays' : opt === 'Weekends' ? '🏖 Weekends' : '⭐ Both'}
              </label>
            ))}
          </div>
          {errors.availability && <span className="field-error">⚠ {errors.availability}</span>}
        </div>
      </div>
    </div>
  )
}
