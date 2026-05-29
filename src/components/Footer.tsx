import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Heart, Sparkles } from 'lucide-react';
import { scrollToSection } from '../utils/scroll';
import { getSettings, SiteSettings } from '../data/settings';
import { cn } from '../utils/cn';

export default function Footer() {
  const [settings, setSettings] = useState<SiteSettings>(getSettings());
  const ctaRef = useRef<HTMLDivElement>(null);
  const [ctaVisible, setCtaVisible] = useState(false);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setCtaVisible(true); obs.unobserve(el); } }, { threshold: 0.2 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [settings]);

  useEffect(() => {
    const update = () => setSettings(getSettings());
    window.addEventListener('lumiere_settings_changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('lumiere_settings_changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, section: string) => { e.preventDefault(); scrollToSection(section); };

  return (
    <footer id="contact" className="bg-[#2c1810] text-white">
      {/* CTA Banner — warm brown, white text has good contrast */}
      <div ref={ctaRef} className="bg-[#5c3d2e]">
        <div className={cn('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center transition-all duration-1000', ctaVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10')}>
          <Sparkles className="w-8 h-8 mx-auto mb-4 text-white" />
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-white mb-3">Ready to Experience {settings.siteName.split(' ')[0]}?</h2>
          <p className="text-white/85 text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 max-w-xl mx-auto">Your perfect look is just an appointment away.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <a href="#booking" onClick={(e) => handleNavClick(e, 'booking')} className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 text-sm sm:text-base bg-white text-[#5c3d2e] font-semibold rounded-full hover:bg-cream transition-all hover:scale-105 btn-glow shadow-lg text-center">Book Your Appointment</a>
            {settings.whatsapp && settings.whatsapp.trim() && (
              <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" className="px-8 py-4 border-2 border-white/50 text-white font-semibold rounded-full hover:bg-white/10 transition-all hover:border-white/70">Chat on WhatsApp</a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center"><span className="text-white font-serif text-xl font-bold">L</span></div>
              <div><span className="font-serif text-2xl font-semibold text-white">{settings.siteName.split(' ')[0]}</span><p className="text-xs tracking-widest uppercase text-[#d4b87a] -mt-1">{settings.tagline}</p></div>
            </div>
            <p className="text-white/60 text-sm leading-relaxed mb-6 max-w-xs">A premium hair and beauty destination where artistry meets luxury.</p>
            <div className="flex gap-3">
              {settings.instagram && settings.instagram.trim() && (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer" title="Instagram" className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-gradient-to-br hover:from-purple-500 hover:via-pink-500 hover:to-orange-400 transition-all hover:scale-110">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                </a>
              )}
              {settings.facebook && settings.facebook.trim() && (
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer" title="Facebook" className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-[#1877F2] transition-all hover:scale-110">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
              )}
              {settings.youtube && settings.youtube.trim() && (
                <a href={settings.youtube} target="_blank" rel="noopener noreferrer" title="YouTube" className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-[#FF0000] transition-all hover:scale-110">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
              )}
              {settings.whatsapp && settings.whatsapp.trim() && (
                <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" title="WhatsApp" className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-[#25D366] transition-all hover:scale-110">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                </a>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold mb-5 text-white">Quick Links</h3>
            <ul className="space-y-3">
              {['services','stylists','gallery','testimonials','booking'].map(l => (
                <li key={l}><a href={`#${l}`} onClick={(e) => handleNavClick(e, l)} className="text-white/60 hover:text-[#d4b87a] transition-colors text-sm capitalize">{l==='booking'?'Book Now':l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold mb-5 text-white">Services</h3>
            <ul className="space-y-3">
              {['Precision Cuts','Colour & Highlights','Bridal Styling','Hair Spa','Makeup Studio'].map(s => (
                <li key={s}><Link to="/services" className="text-white/60 hover:text-[#d4b87a] transition-colors text-sm">{s}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold mb-5 text-white">Visit Us</h3>
            <ul className="space-y-4">
              <li className="flex gap-3 text-sm"><MapPin className="w-5 h-5 text-[#d4b87a] shrink-0 mt-0.5" /><span className="text-white/60">{settings.address}</span></li>
              <li><a href={`tel:${settings.phone.replace(/\s/g,'')}`} className="flex gap-3 text-sm text-white/60 hover:text-[#d4b87a] transition-colors"><Phone className="w-5 h-5 text-[#d4b87a] shrink-0" />{settings.phone}</a></li>
              <li><a href={`mailto:${settings.email}`} className="flex gap-3 text-sm text-white/60 hover:text-[#d4b87a] transition-colors"><Mail className="w-5 h-5 text-[#d4b87a] shrink-0" />{settings.email}</a></li>
              <li className="flex gap-3 text-sm"><Clock className="w-5 h-5 text-[#d4b87a] shrink-0 mt-0.5" /><div className="text-white/60"><p>Mon–Sat: {settings.weekdayOpen.slice(0,5)} – {settings.weekdayClose.slice(0,5)}</p><p>Sun: {settings.sundayOpen.slice(0,5)} – {settings.sundayClose.slice(0,5)}</p></div></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">© 2025 {settings.siteName}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/admin/login" className="text-white/30 hover:text-white/60 text-xs transition-colors">Admin</Link>
            <p className="text-white/40 text-xs flex items-center gap-1">Made with <Heart className="w-3 h-3 text-accent fill-accent" /> in India</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
