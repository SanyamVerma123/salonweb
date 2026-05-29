import { useState, useEffect } from 'react';
import { Menu, X, Phone } from 'lucide-react';
import { scrollToSection } from '../utils/scroll';
import { cn } from '../utils/cn';
import { getSettings, SiteSettings } from '../data/settings';

const navLinks = [
  { label: 'Home', href: 'home' },
  { label: 'Services', href: 'services' },
  { label: 'Stylists', href: 'stylists' },
  { label: 'Gallery', href: 'gallery' },
  { label: 'Testimonials', href: 'testimonials' },
  { label: 'Contact', href: 'contact' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(getSettings());

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMobileOpen]);

  useEffect(() => {
    const update = () => setSettings(getSettings());
    window.addEventListener('lumiere_settings_changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('lumiere_settings_changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, section: string) => {
    e.preventDefault();
    scrollToSection(section);
    setIsMobileOpen(false);
  };

  const phoneHref = `tel:${(settings.phone || '').replace(/\s/g, '')}`;
  const isLight = isScrolled || isMobileOpen;

  return (
    <>
      <nav
        role="navigation"
        aria-label="Main navigation"
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isScrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-md shadow-champagne-dark/10 border-b border-champagne-dark/20'
            : isMobileOpen
              ? 'bg-[#ffffff] shadow-md shadow-champagne-dark/10 border-b border-champagne-dark/20'
              : 'bg-transparent'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18 lg:h-20">
            {/* Logo */}
            <a href="#home" onClick={(e) => handleNavClick(e, 'home')} className="flex items-center gap-2 group">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-accent flex items-center justify-center">
                <span className="text-white font-serif text-lg sm:text-xl font-bold">{(settings.siteName || 'L').charAt(0)}</span>
              </div>
              <div className="flex flex-col">
                <span className={cn(
                  'font-serif text-xl sm:text-2xl font-semibold tracking-wide transition-colors',
                  isLight ? 'text-text-heading' : 'text-white'
                )}>{settings.siteName ? settings.siteName.split(' ')[0] : 'Lumière'}</span>
                <span className={cn(
                  'text-[10px] tracking-[0.25em] uppercase -mt-1 transition-colors',
                  isLight ? 'text-accent' : 'text-[#d4b87a]'
                )}>{settings.tagline || 'Salon & Spa'}</span>
              </div>
            </a>

            {/* Desktop Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={`#${link.href}`}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={cn(
                    'px-4 py-2 text-sm font-medium transition-all rounded-lg',
                    isScrolled
                      ? 'text-text-body hover:text-accent hover:bg-champagne-light'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  )}
                >{link.label}</a>
              ))}
            </div>

            {/* CTA + Mobile */}
            <div className="flex items-center gap-3">
              {settings.phone && (
                <a
                  href={phoneHref}
                  className={cn(
                    'hidden sm:flex items-center gap-2 text-sm transition-colors',
                    isLight ? 'text-text-body' : 'text-white/90'
                  )}
                >
                  <Phone className="w-4 h-4" />
                  <span className="hidden xl:inline">{settings.phone}</span>
                </a>
              )}
              <a
                href="#booking"
                onClick={(e) => handleNavClick(e, 'booking')}
                className="hidden sm:inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-full bg-accent text-white hover:bg-accent-dark transition-all hover:shadow-lg hover:shadow-accent/25 btn-glow"
              >Book Now</a>
              <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className={cn(
                  'lg:hidden p-2 rounded-lg transition-colors',
                  isLight
                    ? 'text-text-heading hover:bg-champagne-light'
                    : 'text-white hover:bg-white/10'
                )}
                aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
              >
                {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu — rendered outside <nav> so no backdrop-filter containing-block issue */}
      <div
        className={cn(
          'lg:hidden fixed inset-0 top-16 z-40 transition-all duration-300',
          isMobileOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2 pointer-events-none'
        )}
        style={{ backgroundColor: '#ffffff' }}
      >
        <div className="flex flex-col p-6 gap-1 h-full" style={{ backgroundColor: '#ffffff' }}>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={`#${link.href}`}
              onClick={(e) => handleNavClick(e, link.href)}
              className="px-4 py-3.5 text-lg font-serif font-medium text-text-heading hover:text-accent hover:bg-champagne-light rounded-xl transition-all"
            >{link.label}</a>
          ))}
          <hr className="my-4 border-champagne-dark/20" />
          <a
            href="#booking"
            onClick={(e) => handleNavClick(e, 'booking')}
            className="flex items-center justify-center px-6 py-4 text-lg font-semibold rounded-full bg-accent text-white hover:bg-accent-dark transition-all"
          >Book Your Appointment</a>
          {settings.phone && (
            <a href={phoneHref} className="flex items-center justify-center gap-2 mt-3 text-text-muted text-sm">
              <Phone className="w-4 h-4" /> {settings.phone}
            </a>
          )}
        </div>
      </div>
    </>
  );
}
