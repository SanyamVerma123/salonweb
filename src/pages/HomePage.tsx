import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Services from '../components/Services';
import Stylists from '../components/Stylists';
import Gallery from '../components/Gallery';
import Testimonials from '../components/Testimonials';
import Location from '../components/Location';
import Booking from '../components/Booking';
import Footer from '../components/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-cream">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Navbar />
      <main id="main-content">
        <Hero />
        <Services />
        <Gallery />
        <Stylists />
        <Testimonials />
        <Location />
        <Booking />
      </main>
      <Footer />
    </div>
  );
}
