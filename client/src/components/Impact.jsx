import { useEffect, useRef } from 'react'

const STATS = [
  { icon: '📚', count: 5000, label: 'Children Educated', suffix: '+' },
  { icon: '🌳', count: 20000, label: 'Trees Planted', suffix: '+' },
  { icon: '🐾', count: 800, label: 'Animals Fed Daily', suffix: '+' },
  { icon: '🧣', count: 50000, label: 'Elders Supported', suffix: '+' },
  { icon: '💪', count: 900, label: 'Women Empowered', suffix: '+' },
  { icon: '🚀', count: 30000, label: 'Youth Skilled', suffix: '+' },
]

function formatNum(n) { return n.toLocaleString('en-IN') }

function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3) }

export default function Impact() {
  const numbersRef = useRef([])
  const animated = useRef(new Set())

  useEffect(() => {
    function animate(el, target, suffix) {
      if (animated.current.has(el)) return
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        animated.current.add(el)
        const duration = 2000
        let start = null
        function step(ts) {
          if (!start) start = ts
          const elapsed = ts - start
          const progress = Math.min(elapsed / duration, 1)
          el.textContent = formatNum(Math.round(easeOutCubic(progress) * target)) + suffix
          if (progress < 1) requestAnimationFrame(step)
          else el.textContent = formatNum(target) + suffix
        }
        requestAnimationFrame(step)
      }
    }

    function onScroll() {
      numbersRef.current.forEach((el, i) => {
        if (el) animate(el, STATS[i].count, STATS[i].suffix)
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section className="impact" id="impact">
      <div className="container">
        <div className="impact-header reveal">
          <span className="section-label">Our Impact</span>
          <h2 className="section-title">Numbers That Tell Our Story</h2>
          <p className="section-desc">
            Every number represents a real life touched, a tree planted, an animal rescued,
            or a senior cared for.
          </p>
        </div>

        <div className="impact-grid stagger">
          {STATS.map((s, i) => (
            <div className="impact-card" key={s.label}>
              <div className="impact-icon" aria-hidden="true">{s.icon}</div>
              <div
                className="impact-number"
                ref={(el) => (numbersRef.current[i] = el)}
              >
                {formatNum(s.count)}{s.suffix}
              </div>
              <div className="impact-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
