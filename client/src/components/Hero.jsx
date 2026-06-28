import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'

const SLIDES = [
  { src: '/images/hero-banner.png',             alt: 'InAmigos Foundation volunteers helping communities' },
  { src: '/home_galary/Bachpanshala.jpeg',       alt: 'Bachpanshala — educating children' },
  { src: '/home_galary/Food_distribution.jpeg',  alt: 'Food distribution drive' },
  { src: '/home_galary/Plant_tree.webp',         alt: 'Tree planting drive' },
  { src: '/home_galary/Udaan.webp',              alt: 'Project Udaan skill development' },
]

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const intervalRef = useRef(null)

  function goTo(idx) { setCurrentSlide(idx) }
  function next() { setCurrentSlide((p) => (p + 1) % SLIDES.length) }

  function startAuto() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(next, 4500)
  }
  function stopAuto() { if (intervalRef.current) clearInterval(intervalRef.current) }

  useEffect(() => { startAuto(); return stopAuto }, [])

  return (
    <section className="hero" id="home" onMouseEnter={stopAuto} onMouseLeave={startAuto}>
      {/* Slideshow */}
      <div className="hero-slideshow">
        {SLIDES.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt={s.alt}
            className={`hero-slide ${i === currentSlide ? 'active' : ''}`}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ))}
        <div className="hero-overlay" />
      </div>

      <div className="container">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="pulse-dot" />
            Serving Humanity Since 2020
          </div>

          <h1>
            Together, We Build a{' '}
            <span className="highlight">Brighter Tomorrow</span>
          </h1>

          <p className="hero-desc">
            InAmigos Foundation empowers communities through education, environmental action,
            animal welfare, and elder care. Your support creates lasting change.
          </p>

          <div className="hero-actions">
            <a href="#donate" className="btn btn-primary">❤️ Donate Now</a>
            <Link to="/volunteer" className="btn btn-glass">🤝 Volunteer →</Link>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <div className="stat-number"><span className="accent" data-count="5000">5000</span>+</div>
              <div className="stat-label">Lives Impacted</div>
            </div>
            <div className="hero-stat">
              <div className="stat-number"><span className="accent" data-count="50">50</span>+</div>
              <div className="stat-label">Volunteers</div>
            </div>
            <div className="hero-stat">
              <div className="stat-number"><span className="accent" data-count="6">6</span></div>
              <div className="stat-label">Active Projects</div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide dots */}
      <div className="slide-dots" aria-hidden="true">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            className={`slide-dot ${i === currentSlide ? 'active' : ''}`}
            onClick={() => { goTo(i); stopAuto() }}
          />
        ))}
      </div>
    </section>
  )
}
