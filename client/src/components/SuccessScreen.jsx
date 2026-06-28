import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

/** Mini confetti animation using canvas */
function Confetti() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const pieces = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: Math.random() * 10 + 5,
      h: Math.random() * 5 + 3,
      color: ['#E85D07', '#F7B928', '#0A7B6C', '#FF8A3D', '#12A890'][Math.floor(Math.random() * 5)],
      vx: (Math.random() - 0.5) * 2,
      vy: Math.random() * 3 + 1,
      angle: Math.random() * 360,
      spin: (Math.random() - 0.5) * 6,
    }))

    let animId
    let active = true

    function draw() {
      if (!active) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pieces.forEach((p) => {
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate((p.angle * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.globalAlpha = 0.85
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
        p.x += p.vx
        p.y += p.vy
        p.angle += p.spin
        if (p.y > canvas.height) {
          p.y = -p.h
          p.x = Math.random() * canvas.width
        }
      })
      animId = requestAnimationFrame(draw)
    }

    draw()

    // Stop after 4 seconds
    const timer = setTimeout(() => {
      active = false
      cancelAnimationFrame(animId)
    }, 4000)

    return () => {
      active = false
      cancelAnimationFrame(animId)
      clearTimeout(timer)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="confetti-wrap"
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999 }}
    />
  )
}

export default function SuccessScreen({ volunteerId, volunteerName }) {
  return (
    <div className="success-screen">
      <Confetti />
      <div className="success-card">
        <div className="success-icon">🎉</div>
        <h2>You're In, {volunteerName?.split(' ')[0]}!</h2>
        <p>
          Thank you for joining the <strong>InAmigos Foundation</strong> volunteer family.
          We've received your registration and our team will reach out to you soon.
        </p>
        <p style={{ marginTop: '0.5rem', color: 'var(--clr-text-muted)', fontSize: '0.875rem' }}>
          Your Registration ID:
        </p>
        <div className="success-id">{volunteerId}</div>
        <p style={{ fontSize: '0.875rem', color: 'var(--clr-text-secondary)', marginBottom: '1.5rem' }}>
          Keep this ID for your records. You'll receive a confirmation email shortly. 💌
        </p>
        <div className="success-actions">
          <a
            href="https://inamigosfoundation.org.in"
            className="btn btn-primary"
          >
            🏠 Back to Main Site
          </a>
          <Link to="/" className="btn btn-secondary">
            Register Another
          </Link>
        </div>
      </div>
    </div>
  )
}
