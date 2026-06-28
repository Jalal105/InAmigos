import { useState } from 'react'

/** Step 3 — Skills & Interests */
const CAUSE_AREAS = [
  { id: 'Education', icon: '📚', label: 'Education' },
  { id: 'Environment', icon: '🌳', label: 'Environment' },
  { id: 'Animal Welfare', icon: '🐾', label: 'Animal Welfare' },
  { id: 'Elder Care', icon: '🧣', label: 'Elder Care' },
  { id: 'Women Empowerment', icon: '💪', label: 'Women Empowerment' },
  { id: 'Skill Development', icon: '🚀', label: 'Skill Dev' },
  { id: 'Food Distribution', icon: '🍱', label: 'Food Distrib.' },
  { id: 'Health & Hygiene', icon: '🏥', label: 'Health' },
]

const COMMON_LANGUAGES = ['Hindi', 'English', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Odia', 'Urdu']

export default function Step3Skills({ data, onChange, errors }) {
  const [skillInput, setSkillInput] = useState('')
  const [langInput, setLangInput] = useState('')

  function toggleCause(id) {
    const current = data.causeAreas || []
    if (current.includes(id)) {
      onChange('causeAreas', current.filter((c) => c !== id))
    } else {
      onChange('causeAreas', [...current, id])
    }
  }

  function addSkill(e) {
    if ((e.key === 'Enter' || e.key === ',') && skillInput.trim()) {
      e.preventDefault()
      const newSkill = skillInput.trim().replace(/,$/, '')
      if (newSkill && !(data.skills || []).includes(newSkill)) {
        onChange('skills', [...(data.skills || []), newSkill])
      }
      setSkillInput('')
    }
  }

  function removeSkill(skill) {
    onChange('skills', (data.skills || []).filter((s) => s !== skill))
  }

  function toggleLanguage(lang) {
    const current = data.languages || []
    if (current.includes(lang)) {
      onChange('languages', current.filter((l) => l !== lang))
    } else {
      onChange('languages', [...current, lang])
    }
  }

  function addCustomLang(e) {
    if ((e.key === 'Enter' || e.key === ',') && langInput.trim()) {
      e.preventDefault()
      const lang = langInput.trim()
      if (lang && !(data.languages || []).includes(lang)) {
        onChange('languages', [...(data.languages || []), lang])
      }
      setLangInput('')
    }
  }

  return (
    <div>
      <h2 className="step-title">🌟 Skills & Interests</h2>
      <p className="step-subtitle">Help us match you to the right projects and teams.</p>

      {/* Cause Areas */}
      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <label className="form-label">
          Cause Areas <span className="required">*</span>
        </label>
        <div className="cause-grid">
          {CAUSE_AREAS.map((cause) => (
            <label
              key={cause.id}
              className={`cause-card ${(data.causeAreas || []).includes(cause.id) ? 'selected' : ''}`}
            >
              <input
                type="checkbox"
                checked={(data.causeAreas || []).includes(cause.id)}
                onChange={() => toggleCause(cause.id)}
              />
              <span className="cause-icon">{cause.icon}</span>
              <span className="cause-name">{cause.label}</span>
            </label>
          ))}
        </div>
        {errors.causeAreas && <span className="field-error" style={{marginTop:'0.4rem'}}>⚠ {errors.causeAreas}</span>}
      </div>

      {/* Languages */}
      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <label className="form-label">
          Languages Known <span className="required">*</span>
        </label>
        <div className="check-group" style={{ marginBottom: '0.5rem' }}>
          {COMMON_LANGUAGES.map((lang) => (
            <label
              key={lang}
              className={`check-chip ${(data.languages || []).includes(lang) ? 'selected-green' : ''}`}
            >
              <input
                type="checkbox"
                checked={(data.languages || []).includes(lang)}
                onChange={() => toggleLanguage(lang)}
              />
              {lang}
            </label>
          ))}
        </div>
        <div className="tags-container">
          {(data.languages || [])
            .filter((l) => !COMMON_LANGUAGES.includes(l))
            .map((lang) => (
              <span key={lang} className="tag-pill">
                {lang}
                <button type="button" onClick={() => toggleLanguage(lang)}>×</button>
              </span>
            ))}
          <input
            type="text"
            className="tags-input"
            placeholder="Add other language, press Enter…"
            value={langInput}
            onChange={(e) => setLangInput(e.target.value)}
            onKeyDown={addCustomLang}
          />
        </div>
        {errors.languages && <span className="field-error">⚠ {errors.languages}</span>}
      </div>

      {/* Skills */}
      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <label className="form-label">Skills / Expertise</label>
        <div className="tags-container">
          {(data.skills || []).map((skill) => (
            <span key={skill} className="tag-pill">
              {skill}
              <button type="button" onClick={() => removeSkill(skill)}>×</button>
            </span>
          ))}
          <input
            type="text"
            className="tags-input"
            placeholder="e.g. Teaching, Photography — press Enter to add…"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={addSkill}
          />
        </div>
        <span className="field-hint">Press Enter or comma after each skill</span>
      </div>

      {/* Prior Experience */}
      <div className="form-group" style={{ marginBottom: '1.25rem' }}>
        <label className="form-label">Prior Volunteer Experience</label>
        <div className="toggle-row">
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={data.hasExperience}
              onChange={(e) => onChange('hasExperience', e.target.checked)}
            />
            <span className="toggle-slider" />
          </label>
          <span className="toggle-label">
            {data.hasExperience ? 'Yes, I have volunteered before' : "No, I'm new to volunteering"}
          </span>
        </div>
      </div>

      {data.hasExperience && (
        <div className="form-group" style={{ marginBottom: '1.25rem', animation: 'fadeIn 0.3s' }}>
          <label className="form-label" htmlFor="experienceDetails">Tell us about your experience</label>
          <textarea
            id="experienceDetails"
            className="form-textarea"
            placeholder="Describe your past volunteer work, organizations, duration…"
            value={data.experienceDetails}
            onChange={(e) => onChange('experienceDetails', e.target.value)}
            rows={3}
          />
        </div>
      )}

      {/* Occupation */}
      <div className="form-group">
        <label className="form-label" htmlFor="occupation">Occupation / Profession</label>
        <input
          id="occupation"
          type="text"
          className="form-input"
          placeholder="e.g. Student, Software Engineer, Teacher…"
          value={data.occupation}
          onChange={(e) => onChange('occupation', e.target.value)}
        />
      </div>
    </div>
  )
}
