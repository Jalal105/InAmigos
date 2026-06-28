import Navbar from '../components/Navbar'
import VolunteerForm from './VolunteerForm'
import Footer from '../components/Footer'

/**
 * /volunteer — Standalone volunteer registration page
 * Includes site navbar so users can navigate back home
 */
export default function VolunteerPage() {
  return (
    <>
      <Navbar />
      <div style={{ paddingTop: 'var(--nav-height)' }}>
        <VolunteerForm />
      </div>
      <Footer />
    </>
  )
}
