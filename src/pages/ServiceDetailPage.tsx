import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, IndianRupee, Star, Check, ChevronDown } from 'lucide-react';
import { getServiceById, getStylists, addBooking, Service, Stylist } from '../data/store';
import { getAvailableTimeSlots, TimeSlot, getDayName, formatDate } from '../data/timeSlots';
import { cn } from '../utils/cn';

export default function ServiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState<Service | null>(null);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', stylistId: '', date: '', time: '', notes: '' });

  useEffect(() => { if (id) { const s = getServiceById(id); if (s) setService(s); else navigate('/services'); } setStylists(getStylists()); }, [id, navigate]);
  useEffect(() => { if (formData.date && service) { const s = getAvailableTimeSlots(formData.date, service.id); setTimeSlots(s); if (formData.time && !s.find(x => x.time === formData.time && x.available)) setFormData(p => ({ ...p, time: '' })); } else setTimeSlots([]); }, [formData.date, formData.time, service]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;
    const sty = stylists.find(s => s.id === formData.stylistId);
    addBooking({ name: formData.name, email: formData.email, phone: formData.phone, serviceId: service.id, serviceName: service.title, stylistId: formData.stylistId, stylistName: sty?.name || 'Any Available', date: formData.date, time: formData.time, notes: formData.notes, status: 'pending', price: service.priceValue, paid: false });
    setBookingSuccess(true);
  };

  const getMinDate = () => new Date().toISOString().split('T')[0];
  const getMaxDate = () => { const d = new Date(); d.setMonth(d.getMonth() + 2); return d.toISOString().split('T')[0]; };

  // Standard input classes for perfect contrast
  const inputCls = "w-full px-4 py-3 rounded-xl bg-white border border-champagne-dark/25 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-sm sm:text-base";
  const labelCls = "block text-sm font-medium text-text-heading mb-1.5";

  if (!service) return <div className="min-h-screen bg-cream flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full" /></div>;

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center shadow-xl border border-champagne-dark/10">
          <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-5 animate-bounce-in"><Check className="w-10 h-10 text-green-600" /></div>
          <h2 className="font-serif text-3xl font-semibold text-text-heading mb-3">Booking Confirmed!</h2>
          <p className="text-text-body mb-2">Thank you, <strong>{formData.name}</strong>!</p>
          <div className="bg-champagne-light rounded-xl p-4 mb-6"><p className="font-semibold text-text-heading">{service.title}</p><p className="text-sm text-text-muted mt-1">{formatDate(formData.date)} at {formData.time}</p></div>
          <p className="text-sm text-text-muted mb-6">Confirmation sent to <strong className="text-text-heading">{formData.phone}</strong></p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/services" className="px-5 py-3 border-2 border-accent text-accent font-semibold rounded-full hover:bg-accent hover:text-white transition-all text-sm">Browse More</Link>
            <Link to="/" className="px-5 py-3 bg-accent text-white font-semibold rounded-full hover:bg-accent-dark transition-all text-sm">Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-white border-b border-champagne-dark/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <Link to="/services" className="inline-flex items-center gap-2 text-text-body hover:text-accent transition-colors text-sm sm:text-base"><ArrowLeft className="w-5 h-5" />Back to Services</Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left */}
          <div>
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-5">
              <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
              {service.popular && <span className="absolute top-3 left-3 px-3 py-1 bg-gold text-white text-xs font-semibold rounded-full">⭐ Popular</span>}
            </div>
            <span className="text-xs font-semibold text-accent uppercase tracking-wider">{service.category}</span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-text-heading mt-2 mb-4">{service.title}</h1>
            <div className="flex items-center gap-6 mb-5">
              <div className="flex items-center gap-1.5"><IndianRupee className="w-6 h-6 text-accent" /><span className="text-2xl font-bold text-text-heading">{service.priceValue.toLocaleString('en-IN')}</span></div>
              <div className="flex items-center gap-1.5 text-text-muted"><Clock className="w-5 h-5" />{service.duration}</div>
            </div>
            <p className="text-text-body leading-relaxed">{service.fullDescription}</p>
            <div className="mt-6 p-6 bg-champagne-light rounded-2xl">
              <h3 className="font-serif text-lg font-semibold text-text-heading mb-3">What's Included</h3>
              <ul className="space-y-2.5">
                {['Professional consultation', 'Premium products used', 'Complimentary refreshments', 'Aftercare guidance'].map(item => (
                  <li key={item} className="flex items-center gap-2.5 text-text-body text-sm"><div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center"><Check className="w-3 h-3 text-accent" /></div>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right — Form */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-lg shadow-champagne-dark/10 border border-champagne-dark/10">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-2xl font-semibold text-text-heading">Book Now</h2>
                <div className="flex items-center gap-1 text-gold"><Star className="w-5 h-5 fill-gold" /><span className="font-semibold text-text-heading">4.9</span></div>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><label className={labelCls}>Full Name *</label><input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Your full name" className={inputCls} /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className={labelCls}>Email *</label><input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="email@example.com" className={inputCls} /></div>
                  <div><label className={labelCls}>Phone *</label><input type="tel" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+91 98765 43210" className={inputCls} /></div>
                </div>
                <div className="relative"><label className={labelCls}>Stylist</label><select value={formData.stylistId} onChange={(e) => setFormData({ ...formData, stylistId: e.target.value })} className={inputCls + " appearance-none pr-10"}><option value="">Any Available</option>{stylists.filter(s => s.serviceIds && s.serviceIds.includes(service.id)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select><ChevronDown className="absolute right-3 bottom-3.5 w-5 h-5 text-text-light pointer-events-none" /></div>
                <div><label className={labelCls}>Date *</label><input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value, time: '' })} min={getMinDate()} max={getMaxDate()} className={inputCls} />{formData.date && <p className="text-xs text-accent mt-1.5">📅 {getDayName(formData.date)}, {formatDate(formData.date)}</p>}</div>
                {formData.date && (
                  <div className="animate-slide-up">
                    <label className={labelCls}>Time * <span className="text-text-light font-normal">({timeSlots.filter(s => s.available).length} available)</span></label>
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                      {timeSlots.map(slot => (
                        <button key={slot.time} type="button" disabled={!slot.available} onClick={() => setFormData({ ...formData, time: slot.time })} className={cn(
                          'time-slot py-2 rounded-lg text-xs font-medium border transition-all',
                          formData.time === slot.time ? 'bg-accent text-white border-accent' : slot.available ? 'bg-white border-champagne-dark/20 text-text-heading hover:border-accent' : 'bg-cream-dark border-champagne-dark/10 text-text-light/50'
                        )}>
                          {slot.time.replace(' AM', '').replace(' PM', '')}<span className="text-[9px] block opacity-70">{slot.time.includes('AM') ? 'AM' : 'PM'}</span>
                        </button>
                      ))}
                    </div>
                    {formData.time && <p className="text-xs text-green-600 mt-2 flex items-center gap-1"><Check className="w-3 h-3" />Selected: {formData.time}</p>}
                  </div>
                )}
                <div><label className={labelCls}>Notes</label><textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={2} placeholder="Any special requests..." className={inputCls + " resize-none"} /></div>
                <div className="p-4 bg-champagne-light rounded-xl">
                  <div className="flex justify-between text-sm"><span className="text-text-body">{service.title}</span><span className="font-semibold text-text-heading">₹{service.priceValue.toLocaleString('en-IN')}</span></div>
                  <hr className="my-2.5 border-champagne-dark/20" />
                  <div className="flex justify-between"><span className="font-semibold text-text-heading">Total</span><span className="text-xl font-bold text-accent">₹{service.priceValue.toLocaleString('en-IN')}</span></div>
                </div>
                <button type="submit" disabled={!formData.time} className={cn('w-full py-4 font-semibold rounded-full transition-all', formData.time ? 'bg-accent text-white hover:bg-accent-dark hover:shadow-lg btn-glow' : 'bg-champagne-dark/30 text-text-light cursor-not-allowed')}>{formData.time ? 'Confirm Booking' : 'Select a time slot'}</button>
                <p className="text-xs text-center text-text-muted">Pay at the salon. Free cancellation up to 24 hours before.</p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
