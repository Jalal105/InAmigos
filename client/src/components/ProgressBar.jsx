/**
 * ProgressBar — shows step indicators and a progress track
 */
const STEPS = [
  { label: 'Personal', icon: '👤' },
  { label: 'Location', icon: '📍' },
  { label: 'Skills', icon: '🌟' },
  { label: 'Commit', icon: '🤝' },
]

export default function ProgressBar({ currentStep }) {
  const pct = ((currentStep - 1) / (STEPS.length - 1)) * 100

  return (
    <div className="progress-section">
      <div className="container">
        <div className="progress-inner">
          {/* Step dots */}
          <div className="step-indicators">
            <div
              className="line-fill"
              style={{ width: `calc(${pct}% - 4rem)` }}
            />
            {STEPS.map((step, idx) => {
              const stepNum = idx + 1
              const isCompleted = stepNum < currentStep
              const isActive = stepNum === currentStep
              return (
                <div
                  key={step.label}
                  className={`step-dot ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                >
                  <div className="step-dot-circle">
                    {isCompleted ? '✓' : isActive ? step.icon : stepNum}
                  </div>
                  <span className="step-dot-label">{step.label}</span>
                </div>
              )
            })}
          </div>

          {/* Progress bar */}
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${pct + 25}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
