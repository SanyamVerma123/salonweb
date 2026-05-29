import { useState, useEffect, useMemo, useRef } from 'react';
import { Star, Edit2, ArrowLeft, Check, Scissors, Calendar as CalIcon, Clock, Search, X, MapPin } from 'lucide-react';
import { getSettings } from '../data/settings';
import { buildMapUrl } from '../utils/mapUtils';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from '../hooks/useInView';
import { getServices, getStylistsForService, getStylists, addBooking, Service, Stylist } from '../data/store';
import { getAvailableTimeSlots, getAvailableStylistsForSlot, formatDate } from '../data/timeSlots';
import { CalendarScheduler } from './ui/calendar-scheduler';
import { SlideButton } from './ui/slide-button';
import { cn } from '../utils/cn';

type Step = 'customer' | 'service' | 'stylist' | 'datetime' | 'summary';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'hair', label: 'Hair' },
  { id: 'beauty', label: 'Beauty' },
  { id: 'spa', label: 'Spa & Wellness' },
  { id: 'bridal', label: 'Bridal' },
];

function toDateStr(d: Date): string {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function CloudWatcher() {
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [eyePos, setEyePos] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  useEffect(() => {
    const offsetX = ((cursor.x / window.innerWidth) - 0.5) * 30;
    const offsetY = ((cursor.y / window.innerHeight) - 0.5) * 15;
    setEyePos({ x: offsetX, y: offsetY });
  }, [cursor]);

  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 200);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex justify-center mb-2">
      <div className="relative w-48 h-28 sm:w-56 sm:h-32">
        <img
          src="https://pub-940ccf6255b54fa799a9b01050e6c227.r2.dev/cloud.jpg"
          alt="Cloud character"
          className="w-full h-full object-contain"
        />
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="absolute flex justify-center items-end overflow-hidden"
            style={{
              top: '48%',
              left: idx === 0 ? '34%' : '52%',
              width: 20,
              height: blink ? 5 : 28,
              borderRadius: blink ? '2px' : '50% / 60%',
              backgroundColor: 'white',
              transition: 'all 0.15s ease',
            }}
          >
            <div
              className="bg-black"
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                marginBottom: 3,
                transform: `translate(${eyePos.x * 0.5}px, 0px)`,
                transition: 'all 0.1s ease',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Booking() {
  const [services, setServices] = useState<Service[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [step, setStep] = useState<Step>('customer');
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedStylistId, setSelectedStylistId] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { ref: sectionRef, isInView: sectionVisible } = useInView(0.1);

  useEffect(() => { setServices(getServices()); setStylists(getStylists()); }, []);

  const filteredServices = useMemo(() => {
    return services.filter(s => {
      const catMatch = activeCategory === 'all' || s.category === activeCategory;
      const searchMatch = !searchQuery || s.title.toLowerCase().includes(searchQuery.toLowerCase());
      return catMatch && searchMatch;
    });
  }, [services, activeCategory, searchQuery]);

  const filteredStylists = useMemo(() => {
    if (!selectedServiceId) return [];
    if (selectedDate && selectedTime) {
      return getAvailableStylistsForSlot(selectedServiceId, toDateStr(selectedDate!), selectedTime);
    }
    return getStylistsForService(selectedServiceId);
  }, [selectedServiceId, selectedDate, selectedTime]);

  const selectedService = services.find(s => s.id === selectedServiceId);
  const selectedStylist = stylists.find(s => s.id === selectedStylistId);

  const bookedDates = useMemo(() => {
    const settings = getSettings();

    // Admin-blocked full dates (always strikethrough regardless of service)
    const adminBlocked = (settings.blockedDates || []).map(d => {
      const [y, m, day] = d.split('-').map(Number);
      return new Date(y, m - 1, day);
    });

    if (!selectedServiceId) return adminBlocked;

    // Fully-booked dates for this service:
    // capacity = number of stylists who can do this service
    const capacity = Math.max(1, getStylistsForService(selectedServiceId).length);

    const bookings: Array<{ date: string; serviceId: string; stylistId: string; status: string }> =
      JSON.parse(localStorage.getItem('lumiere_bookings') || '[]');

    // Count ACTIVE bookings (not cancelled, not completed) per date for stylists of this service
    const fullyBooked = new Map<string, number>();
    const qualifiedStylistIds = new Set(getStylistsForService(selectedServiceId).map(s => s.id));
    bookings.forEach(b => {
      if (
        b.serviceId === selectedServiceId &&
        b.status !== 'cancelled' &&
        b.status !== 'completed' &&
        (qualifiedStylistIds.has(b.stylistId) || !b.stylistId)
      ) {
        fullyBooked.set(b.date, (fullyBooked.get(b.date) || 0) + 1);
      }
    });

    const serviceFullDates = Array.from(fullyBooked.entries())
      .filter(([_, c]) => c >= capacity)
      .map(([d]) => {
        const [y, m, day] = d.split('-').map(Number);
        return new Date(y, m - 1, day);
      });

    return [...adminBlocked, ...serviceFullDates];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedServiceId, services]);

  const availableTimeSlots = useMemo(() => {
    if (!selectedDate || !selectedServiceId) return [] as { time: string; available: boolean }[];
    return getAvailableTimeSlots(toDateStr(selectedDate!), selectedServiceId);
  }, [selectedDate, selectedServiceId]);

  const canProceed = () => {
    switch (step) {
      case 'customer': return customer.name && customer.phone;
      case 'service': return !!selectedServiceId;
      case 'stylist': return !!selectedStylistId;
      case 'datetime': return !!selectedDate && !!selectedTime;
      default: return false;
    }
  };

  const handleSubmitBooking = () => {
    if (!selectedService || !selectedDate || !selectedTime) return;
    addBooking({
      name: customer.name, email: customer.email, phone: customer.phone,
      serviceId: selectedService.id, serviceName: selectedService.title,
      stylistId: selectedStylistId, stylistName: selectedStylist?.name || 'Any Available',
      date: toDateStr(selectedDate!), time: selectedTime, notes: '',
      status: 'pending', price: selectedService.priceValue, paid: false,
    });
    setShowSuccess(true);
  };

  const reset = () => {
    setStep('customer'); setCustomer({ name: '', email: '', phone: '' });
    setSelectedServiceId(''); setSelectedStylistId('');
    setSelectedDate(new Date()); setSelectedTime(null);
    setShowSuccess(false); setActiveCategory('all'); setSearchQuery('');
  };

  const inputCls = "w-full px-4 py-3 rounded-xl bg-white border border-champagne-dark/20 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-sm sm:text-base";

  if (showSuccess) {
    const salonSettings = getSettings();
    return (
      <section id="booking" className="py-20 sm:py-28 bg-cream">
        <div className="max-w-lg mx-auto px-4">
          {/* Confirmation header */}
          <div className="text-center mb-6">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-6">
              <Check className="w-10 h-10 text-green-600" />
            </motion.div>
            <h2 className="font-serif text-3xl font-semibold text-text-heading mb-2">Booking Confirmed!</h2>
            <p className="text-text-body mb-4">Thank you, <strong>{customer.name}</strong>! We can't wait to see you.</p>
          </div>

          {/* Booking details */}
          <div className="bg-champagne-light rounded-2xl p-5 mb-5">
            <p className="font-semibold text-text-heading">{selectedService?.title}</p>
            {selectedDate && selectedTime && <p className="text-sm text-text-muted mt-1">{formatDate(toDateStr(selectedDate!))} at {selectedTime}</p>}
            {selectedStylist && <p className="text-sm text-accent mt-1">with {selectedStylist.name}</p>}
            <p className="text-accent font-bold mt-2">{selectedService?.price}</p>
          </div>

          <p className="text-text-muted text-sm text-center mb-6">Confirmation sent to {customer.phone}</p>

          {/* See you soon map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-2xl overflow-hidden border border-champagne-dark/15 shadow-md mb-6"
          >
            <div className="bg-accent px-4 py-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-white flex-shrink-0" />
              <p className="text-white text-sm font-semibold">See you soon at {salonSettings.siteName}!</p>
            </div>
            <iframe
              title="Salon location"
              src={buildMapUrl(salonSettings.address)}
              width="100%"
              height="220"
              style={{ border: 0, display: 'block' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="bg-white px-4 py-3 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-text-heading font-medium">{salonSettings.address}</p>
                <a
                  href={`https://maps.google.com/maps?q=${encodeURIComponent(salonSettings.address)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="text-xs text-accent hover:underline mt-0.5 inline-block"
                >Open in Google Maps →</a>
              </div>
            </div>
          </motion.div>

          <div className="text-center">
            <button onClick={reset} className="px-8 py-3.5 bg-accent text-white font-semibold rounded-full hover:bg-accent-dark transition-all btn-glow">Book Another</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="booking" className="py-20 sm:py-28 bg-cream overflow-hidden" ref={sectionRef}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={cn('text-center mb-10 sm:mb-14 transition-all duration-1000', sectionVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12')}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">Book Now</span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-text-heading mb-5">Your Beauty Journey<br /><span className="gradient-text">Starts Here</span></h2>
        </div>

        <motion.div className={cn('transition-all duration-1000', sectionVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')}>
          {/* Step indicators — no emoji icons */}
          <div className="flex items-center justify-center gap-2 sm:gap-4 mb-8">
            {[
              { key: 'customer' as Step, label: 'You' },
              { key: 'service' as Step, label: 'Service' },
              { key: 'datetime' as Step, label: 'Date & Time' },
              { key: 'stylist' as Step, label: 'Stylist' },
            ].map((s, i) => (
              <div key={s.key} className="flex items-center">
                <button onClick={() => { if (i <= ['customer','service','datetime','stylist'].indexOf(step)) setStep(s.key); }} className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all', step === s.key ? 'bg-accent text-white' : step >= s.key ? 'bg-accent/10 text-accent' : 'bg-cream-dark text-text-muted')}>
                  <span className="hidden sm:inline">{s.label}</span>
                  <span className="sm:hidden">{i + 1}</span>
                </button>
                {i < 3 && <div className={cn('w-4 sm:w-8 h-0.5 mx-1 rounded-full', step > s.key ? 'bg-accent' : 'bg-champagne-dark/20')} />}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-champagne-dark/10 border border-champagne-dark/10 p-6 sm:p-8">
            {/* Cloud watcher persists across all steps until booking confirmed */}
            <CloudWatcher />
            <AnimatePresence mode="wait">
              {/* STEP 1: Customer Info */}
              {step === 'customer' && (
                <motion.div key="customer" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-text-heading">Tell us about yourself</h3>
                  <p className="text-text-muted text-sm">We'll use this info to confirm your booking.</p>
                  <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-text-heading mb-1.5">Full Name *</label><input type="text" value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} placeholder="Your full name" className={inputCls} /></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div><label className="block text-sm font-medium text-text-heading mb-1.5">Email</label><input type="email" value={customer.email} onChange={e => setCustomer({ ...customer, email: e.target.value })} placeholder="email@example.com" className={inputCls} /></div>
                      <div><label className="block text-sm font-medium text-text-heading mb-1.5">Phone *</label><input type="tel" value={customer.phone} onChange={e => setCustomer({ ...customer, phone: e.target.value })} placeholder="+91 98765 43210" className={inputCls} /></div>
                    </div>
                  </div>
                  <button onClick={() => setStep('service')} disabled={!canProceed()} className={cn('w-full py-3.5 rounded-xl font-semibold transition-all', canProceed() ? 'bg-accent text-white hover:bg-accent-dark' : 'bg-cream-dark text-text-light cursor-not-allowed')}>Continue</button>
                </motion.div>
              )}

              {/* STEP 2: Service */}
              {step === 'service' && (
                <motion.div key="service" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  <div className="flex items-center gap-3"><button onClick={() => setStep('customer')} className="p-2 hover:bg-champagne-light rounded-lg"><ArrowLeft className="w-5 h-5 text-text-muted" /></button><h3 className="font-serif text-xl sm:text-2xl font-semibold text-text-heading">Select a Service</h3></div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
                      <input type="text" placeholder="Search services..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-cream border border-champagne-dark/15 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-sm" />
                      {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-light hover:text-text-heading"><X className="w-4 h-4" /></button>}
                    </div>
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {categories.map(cat => (
                        <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className={cn('px-3 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all', activeCategory === cat.id ? 'bg-accent text-white shadow-sm' : 'bg-champagne-light text-text-body hover:bg-champagne')}>{cat.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-3 max-h-[340px] overflow-y-auto">
                    {filteredServices.map(svc => (
                      <button key={svc.id} onClick={() => { setSelectedServiceId(svc.id); setSelectedStylistId(''); }} className={cn('w-full text-left p-4 rounded-xl border-2 transition-all flex justify-between items-center', selectedServiceId === svc.id ? 'border-accent bg-accent/5' : 'border-champagne-dark/10 hover:border-accent/30 bg-white')}>
                        <div><p className="font-semibold text-text-heading">{svc.title}</p><p className="text-xs text-text-muted mt-0.5">{svc.category} · {svc.duration}</p></div>
                        <span className={cn('font-bold text-sm', selectedServiceId === svc.id ? 'text-accent' : 'text-text-body')}>{svc.price}</span>
                      </button>
                    ))}
                    {filteredServices.length === 0 && <p className="text-text-muted text-center py-8">No services found. Try a different category.</p>}
                  </div>
                  <button onClick={() => setStep('datetime')} disabled={!canProceed()} className={cn('w-full py-3.5 rounded-xl font-semibold transition-all', canProceed() ? 'bg-accent text-white hover:bg-accent-dark' : 'bg-cream-dark text-text-light cursor-not-allowed')}>Continue</button>
                </motion.div>
              )}

              {/* STEP 3: Date & Time */}
              {step === 'datetime' && (
                <motion.div key="datetime" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  <div className="flex items-center gap-3"><button onClick={() => setStep('service')} className="p-2 hover:bg-champagne-light rounded-lg"><ArrowLeft className="w-5 h-5 text-text-muted" /></button><h3 className="font-serif text-xl sm:text-2xl font-semibold text-text-heading">Select Date & Time</h3></div>
                  <CalendarScheduler
                    selectedDate={selectedDate}
                    selectedTime={selectedTime}
                    onDateSelect={(d: Date | undefined) => { setSelectedDate(d); setSelectedTime(null); setSelectedStylistId(''); }}
                    onTimeSelect={(t: string) => { setSelectedTime(t); setSelectedStylistId(''); }}
                    bookedDates={bookedDates}
                    timeSlots={availableTimeSlots.map(s => ({ time: s.time, available: s.available }))}
                    onConfirm={() => setStep('stylist')}
                    showReset
                  />
                </motion.div>
              )}

              {/* STEP 4: Stylist */}
              {step === 'stylist' && (
                <motion.div key="stylist" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  <div className="flex items-center gap-3"><button onClick={() => setStep('datetime')} className="p-2 hover:bg-champagne-light rounded-lg"><ArrowLeft className="w-5 h-5 text-text-muted" /></button><h3 className="font-serif text-xl sm:text-2xl font-semibold text-text-heading">Choose Your Stylist</h3></div>
                  {selectedService && <p className="text-sm text-text-muted">Stylists available for <strong className="text-text-heading">{selectedService.title}</strong> at this time ({filteredStylists.length} available):</p>}
                  <div className="grid gap-3 max-h-[340px] overflow-y-auto">
                    {filteredStylists.map(s => (
                      <button key={s.id} onClick={() => setSelectedStylistId(s.id)} className={cn('w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4', selectedStylistId === s.id ? 'border-accent bg-accent/5' : 'border-champagne-dark/10 hover:border-accent/30 bg-white')}>
                        <img src={s.image} alt={s.name} className="w-12 h-12 rounded-full object-cover" />
                        <div className="flex-1"><p className="font-semibold text-text-heading">{s.name}</p><p className="text-xs text-text-muted">{s.specialty} · {s.experience}</p></div>
                        <div className="flex items-center gap-1 text-gold"><Star className="w-4 h-4 fill-gold" /><span className="text-sm font-semibold text-text-heading">4.9</span></div>
                      </button>
                    ))}
                    {filteredStylists.length === 0 && <p className="text-text-muted text-center py-4">No stylists available for this service at the selected time. Please choose a different time.</p>}
                  </div>
                  <button onClick={() => setStep('summary')} disabled={!canProceed()} className={cn('w-full py-3.5 rounded-xl font-semibold transition-all', canProceed() ? 'bg-accent text-white hover:bg-accent-dark' : 'bg-cream-dark text-text-light cursor-not-allowed')}>Review & Confirm</button>
                </motion.div>
              )}

              {/* STEP 5: Summary */}
              {step === 'summary' && (
                <motion.div key="summary" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                  <div className="flex items-center gap-3"><button onClick={() => setStep('stylist')} className="p-2 hover:bg-champagne-light rounded-lg"><ArrowLeft className="w-5 h-5 text-text-muted" /></button><h3 className="font-serif text-xl sm:text-2xl font-semibold text-text-heading">Confirm Your Booking</h3></div>
                  <div className="bg-champagne-light rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-3 pb-4 border-b border-champagne-dark/15">
                      {selectedStylist ? (
                        <>
                          <img src={selectedStylist.image} alt={selectedStylist.name} className="w-12 h-12 rounded-full object-cover" />
                          <div><p className="font-semibold text-text-heading text-sm">{selectedStylist.name}</p><p className="text-xs text-text-muted">{selectedStylist.role}</p></div>
                        </>
                      ) : (
                        <div><p className="font-semibold text-text-heading text-sm">Any Available Stylist</p><p className="text-xs text-text-muted">We'll assign the best available stylist for you</p></div>
                      )}
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-sm text-text-body"><Scissors className="w-4 h-4 text-accent" /> Service:</div>
                        <div className="flex items-center gap-2"><span className="font-semibold text-text-heading text-sm">{selectedService?.title}</span><button onClick={() => setStep('service')} className="text-text-muted hover:text-accent"><Edit2 className="w-3.5 h-3.5" /></button></div>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-sm text-text-body"><CalIcon className="w-4 h-4 text-accent" /> Date:</div>
                        <div className="flex items-center gap-2"><span className="font-semibold text-text-heading text-sm">{selectedDate?.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}</span><button onClick={() => setStep('datetime')} className="text-text-muted hover:text-accent"><Edit2 className="w-3.5 h-3.5" /></button></div>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-sm text-text-body"><Clock className="w-4 h-4 text-accent" /> Time:</div>
                        <div className="flex items-center gap-2"><span className="font-semibold text-accent text-sm">{selectedTime}</span><button onClick={() => setStep('datetime')} className="text-text-muted hover:text-accent"><Edit2 className="w-3.5 h-3.5" /></button></div>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-champagne-dark/15">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-sm text-text-body">Customer:</div>
                        <div className="flex items-center gap-2"><span className="font-semibold text-text-heading text-sm">{customer.name}</span><button onClick={() => setStep('customer')} className="text-text-muted hover:text-accent"><Edit2 className="w-3.5 h-3.5" /></button></div>
                      </div>
                      <p className="text-xs text-text-muted mt-1">{customer.phone}{customer.email ? ` · ${customer.email}` : ''}</p>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-champagne-dark/15">
                      <span className="text-sm text-text-body font-medium">Total</span>
                      <span className="text-xl font-bold text-accent">{selectedService?.price}</span>
                    </div>
                  </div>
                  <SlideButton onSlideComplete={handleSubmitBooking} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
