import { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import ProgressBar from '../../components/ProgressBar'
import SuccessScreen from '../../components/SuccessScreen'
import Step1Personal from './Step1Personal'
import Step2Location from './Step2Location'
import Step3Skills from './Step3Skills'
import Step4Commitment from './Step4Commitment'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const INITIAL_DATA = {
  // Step 1
  fullName: '', email: '', password: '', phone: '', dob: '', gender: '',
  // Step 2
  city: '', state: '', pinCode: '', availability: [], hoursPerWeek: '',
  // Step 3
  causeAreas: [], skills: [], languages: [], hasExperience: false,
  experienceDetails: '', occupation: '',
  // Step 4
  emergencyName: '', emergencyPhone: '', motivation: '',
  heardFrom: '', agreedTerms: false, agreedConduct: false,
}

// Per-step validation
function validateStep(step, data) {
  const errors = {}

  if (step === 1) {
    if (!data.fullName.trim()) errors.fullName = 'Full name is required'
    else if (data.fullName.trim().length < 2) errors.fullName = 'Name must be at least 2 characters'

    if (!data.email.trim()) errors.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(data.email)) errors.email = 'Enter a valid email address'

    if (!data.password) errors.password = 'Password is required'
    else if (data.password.length < 6) errors.password = 'Password must be at least 6 characters'

    if (!data.phone) errors.phone = 'Phone number is required'
    else if (!/^[6-9]\d{9}$/.test(data.phone)) errors.phone = 'Enter a valid 10-digit mobile number'

    if (!data.dob) errors.dob = 'Date of birth is required'
    if (!data.gender) errors.gender = 'Please select your gender'
  }

  if (step === 2) {
    if (!data.city.trim()) errors.city = 'City is required'
    if (!data.state) errors.state = 'Please select your state'
    if (!data.pinCode) errors.pinCode = 'Pin code is required'
    else if (!/^\d{6}$/.test(data.pinCode)) errors.pinCode = 'Enter a valid 6-digit pin code'
    if (!data.availability.length) errors.availability = 'Please select your availability'
    if (!data.hoursPerWeek) errors.hoursPerWeek = 'Please enter hours per week'
    else if (data.hoursPerWeek < 1 || data.hoursPerWeek > 40) errors.hoursPerWeek = 'Must be between 1–40 hours'
  }

  if (step === 3) {
    if (!data.causeAreas.length) errors.causeAreas = 'Please select at least one cause area'
    if (!data.languages.length) errors.languages = 'Please select at least one language'
  }

  if (step === 4) {
    if (!data.emergencyName.trim()) errors.emergencyName = 'Emergency contact name is required'
    if (!data.emergencyPhone) errors.emergencyPhone = 'Emergency contact phone is required'
    else if (!/^[6-9]\d{9}$/.test(data.emergencyPhone)) errors.emergencyPhone = 'Enter a valid 10-digit number'
    if (!data.agreedTerms) errors.agreedTerms = 'You must agree to the terms and conditions'
    if (!data.agreedConduct) errors.agreedConduct = 'You must agree to the code of conduct'
  }

  return errors
}

export default function VolunteerForm() {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState(INITIAL_DATA)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(null) // { id, name }

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error on change
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function handleNext() {
    const stepErrors = validateStep(step, formData)
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      // Scroll to first error
      const firstErrorEl = document.querySelector('.field-error')
      if (firstErrorEl) firstErrorEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setErrors({})
    setStep((s) => s + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleBack() {
    setStep((s) => s - 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit() {
    const stepErrors = validateStep(4, formData)
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        ...formData,
        hoursPerWeek: Number(formData.hoursPerWeek),
        agreedTerms: formData.agreedTerms.toString(),
      }
      const { data } = await axios.post(`${API_BASE}/volunteers`, payload)
      setSubmitted({ id: data.data.id, name: data.data.fullName })
      toast.success('Registration submitted! 🎉')
    } catch (err) {
      const msg = err.response?.data?.message || 'Submission failed. Please try again.'
      toast.error(msg)
      if (err.response?.status === 409) {
        setErrors({ email: 'This email is already registered.' })
        setStep(1)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return <SuccessScreen volunteerId={submitted.id} volunteerName={submitted.name} />
  }

  return (
    <div>
      {/* Hero Banner */}
      <div className="form-hero">
        <div className="container">
          <div className="form-hero-badge">
            <span>🤝</span> Volunteer Registration
          </div>
          <h1>Join Our Mission</h1>
          <p>
            Become a part of the InAmigos family and help us create lasting change
            across education, environment, animal welfare, and elder care.
          </p>
        </div>
      </div>

      {/* Progress */}
      <ProgressBar currentStep={step} />

      {/* Form Card */}
      <div className="form-section">
        <div className="container">
          <div className="form-card" key={step}>
            {step === 1 && (
              <Step1Personal data={formData} onChange={handleChange} errors={errors} />
            )}
            {step === 2 && (
              <Step2Location data={formData} onChange={handleChange} errors={errors} />
            )}
            {step === 3 && (
              <Step3Skills data={formData} onChange={handleChange} errors={errors} />
            )}
            {step === 4 && (
              <Step4Commitment
                data={formData}
                onChange={handleChange}
                errors={errors}
                isSubmitting={isSubmitting}
              />
            )}

            {/* Navigation */}
            <div className="form-nav">
              {step > 1 ? (
                <button className="btn-form-secondary" onClick={handleBack} disabled={isSubmitting}>
                  ← Back
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button className="btn-form-primary" onClick={handleNext}>
                  Next Step →
                </button>
              ) : (
                <button
                  className="btn-form-success"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting…' : '✅ Submit Registration'}
                </button>
              )}
            </div>

            {/* Step counter */}
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', color: 'var(--clr-text-muted)' }}>
              Step {step} of 4
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
