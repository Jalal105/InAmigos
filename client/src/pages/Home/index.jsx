import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import Hero from '../../components/Hero'
import About from '../../components/About'
import Projects from '../../components/Projects'
import Impact from '../../components/Impact'
import VolunteerCTA from '../../components/VolunteerCTA'
import Donate from '../../components/Donate'
import Instagram from '../../components/Instagram'
import Footer from '../../components/Footer'
import { Link } from 'react-router-dom'

/* CTA Section */
function CTASection() {
  return (
    <section className="cta-section" aria-label="Call to action">
      <div className="container reveal">
        <h2>Ready to Make an Impact?</h2>
        <p>
          Join thousands of supporters who believe in the power of compassion.
          Together, we can create a world where every being thrives.
        </p>
        <div className="cta-actions">
          <a href="#donate" className="btn btn-white">❤️ Donate Now</a>
          <Link to="/volunteer" className="btn btn-glass">🤝 Volunteer →</Link>
        </div>
      </div>
    </section>
  )
}

/* Back to top button */
function BackToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <button
      className={`back-to-top ${visible ? 'visible' : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
    >
      ↑
    </button>
  )
}

/* Scroll reveal driver */
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger')
    function check() {
      const wh = window.innerHeight
      els.forEach((el) => {
        if (el.getBoundingClientRect().top < wh - 100) el.classList.add('active')
      })
    }
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check, { passive: true })
    check()
    setTimeout(check, 300)
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check) }
  }, [])
}

export default function Home() {
  useScrollReveal()

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Projects />
        <Impact />
        <VolunteerCTA />
        <Donate />
        <CTASection />
        <Instagram />
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}
