import { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Navigation } from 'lucide-react';
import { getSettings, SiteSettings } from '../data/settings';
import { buildMapUrl } from '../utils/mapUtils';
import { useInView } from '../hooks/useInView';
import { cn } from '../utils/cn';

export default function Location() {
  const [settings, setSettings] = useState<SiteSettings>(getSettings());
  const { ref, isInView } = useInView(0.15);

  useEffect(() => {
    const update = () => setSettings(getSettings());
    window.addEventListener('lumiere_settings_changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('lumiere_settings_changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  const hours = [
    { day: 'Mon – Fri', open: settings.weekdayOpen, close: settings.weekdayClose },
    { day: 'Saturday', open: settings.saturdayOpen, close: settings.saturdayClose },
    { day: 'Sunday',   open: settings.sundayOpen,   close: settings.sundayClose  },
  ];

  return (
    <section id="location" className="py-20 sm:py-28 bg-white" aria-labelledby="location-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div
          ref={ref}
          className={cn(
            'text-center max-w-2xl mx-auto mb-12 transition-all duration-1000',
            isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          )}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
            <MapPin className="w-3.5 h-3.5" /> Find Us
          </span>
          <h2 id="location-heading" className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-text-heading mb-4">
            Visit Our <span className="gradient-text">Studio</span>
          </h2>
          <p className="text-text-body text-sm sm:text-base leading-relaxed">
            We're conveniently located in the heart of the city. Come in and experience the Lumière difference.
          </p>
        </div>

        {/* Two-column layout */}
        <div className={cn(
          'grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch transition-all duration-1000 delay-200',
          isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        )}>

          {/* LEFT — Info card */}
          <div className="bg-cream rounded-3xl p-8 sm:p-10 flex flex-col gap-7 border border-champagne-dark/10 shadow-sm">

            {/* Salon name + address */}
            <div className="flex gap-4">
              <div className="mt-1 flex-shrink-0 w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-text-heading mb-1">{settings.siteName}</p>
                <p className="text-text-body text-sm leading-relaxed">{settings.address}</p>
                <a
                  href={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 text-accent text-sm font-medium hover:underline"
                >
                  <Navigation className="w-3.5 h-3.5" /> Get Directions
                </a>
              </div>
            </div>

            {/* Phone */}
            {settings.phone && (
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Phone</p>
                  <a href={`tel:${settings.phone.replace(/\s/g,'')}`} className="text-text-heading font-medium hover:text-accent transition-colors">
                    {settings.phone}
                  </a>
                </div>
              </div>
            )}

            {/* Email */}
            {settings.email && (
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Email</p>
                  <a href={`mailto:${settings.email}`} className="text-text-heading font-medium hover:text-accent transition-colors">
                    {settings.email}
                  </a>
                </div>
              </div>
            )}

            {/* Hours */}
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
                <Clock className="w-5 h-5 text-accent" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-3">Opening Hours</p>
                <div className="space-y-2">
                  {hours.map(({ day, open, close }) => (
                    <div key={day} className="flex items-center justify-between">
                      <span className="text-sm text-text-body">{day}</span>
                      <span className="text-sm font-semibold text-text-heading">
                        {open && close ? `${open} – ${close}` : 'Closed'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Book CTA */}
            <a
              href="#booking"
              onClick={e => { e.preventDefault(); document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="mt-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-accent text-white font-semibold rounded-full hover:bg-accent-dark transition-all btn-glow text-sm"
            >
              Book an Appointment
            </a>
          </div>

          {/* RIGHT — Map */}
          <div className="rounded-3xl overflow-hidden shadow-xl border border-champagne-dark/10 min-h-[380px] lg:min-h-0">
            <iframe
              title="Salon location map"
              src={buildMapUrl(settings.address)}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: 380 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
