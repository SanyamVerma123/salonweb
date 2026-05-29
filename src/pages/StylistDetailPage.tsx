import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Star, MapPin, Calendar, ExternalLink } from 'lucide-react';
import { getStylistById, getServices, Stylist, Service } from '../data/store';

export default function StylistDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stylist, setStylist] = useState<Stylist | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (id) { const s = getStylistById(id); if (s) setStylist(s); else navigate('/'); }
    setServices(getServices());
    setTimeout(() => setIsLoaded(true), 100);
  }, [id, navigate]);

  if (!stylist) return <div className="min-h-screen bg-cream flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full" /></div>;

  const relatedServices = services.filter(s => stylist.specialty.toLowerCase().includes(s.category) || stylist.skills.some(skill => s.title.toLowerCase().includes(skill.toLowerCase()))).slice(0, 3);

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-white border-b border-champagne-dark/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <Link to="/" className="inline-flex items-center gap-2 text-text-body hover:text-accent transition-colors text-sm"><ArrowLeft className="w-5 h-5" />Back to Team</Link>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
          <div className={`lg:col-span-1 transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="bg-white rounded-3xl overflow-hidden shadow-lg shadow-champagne-dark/10 lg:sticky lg:top-24">
              <div className="aspect-[3/4] sm:aspect-square lg:aspect-[3/4] relative">
                <img src={stylist.image} alt={stylist.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2c1810]/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6"><h1 className="font-serif text-2xl font-semibold text-white">{stylist.name}</h1><p className="text-[#d4b87a] text-sm">{stylist.role}</p></div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-4 mb-4"><div className="flex items-center gap-1 text-gold"><Star className="w-5 h-5 fill-gold" /><span className="font-semibold text-text-heading">4.9</span></div><span className="text-text-muted">•</span><span className="text-text-body">{stylist.experience}</span></div>
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-2.5 text-text-body"><MapPin className="w-4 h-4 text-accent flex-shrink-0" />Lumière Salon, Indiranagar</div>
                  <div className="flex items-center gap-2.5 text-text-body"><Clock className="w-4 h-4 text-accent flex-shrink-0" />{stylist.availability}</div>
                </div>
                <a href={stylist.instagram} target="_blank" rel="noopener noreferrer" className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3 border-2 border-accent text-accent font-semibold rounded-full hover:bg-accent hover:text-white transition-all text-sm"><ExternalLink className="w-4 h-4" />Follow on Instagram</a>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2 space-y-6">
            <div className={`bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-champagne-dark/10 transition-all duration-700 delay-100 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <h2 className="font-serif text-2xl font-semibold text-text-heading mb-4">About</h2>
              <p className="text-text-body leading-relaxed">{stylist.bio}</p>
            </div>
            <div className={`bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-champagne-dark/10 transition-all duration-700 delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <h2 className="font-serif text-2xl font-semibold text-text-heading mb-4">Specializations</h2>
              <div className="flex flex-wrap gap-2">{stylist.skills.map(skill => <span key={skill} className="px-4 py-2 bg-champagne-light text-text-body rounded-full font-medium text-sm">{skill}</span>)}</div>
            </div>
            <div className={`bg-champagne-light rounded-2xl p-6 sm:p-8 transition-all duration-700 delay-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <h2 className="font-serif text-2xl font-semibold text-text-heading mb-3">Primary Expertise</h2>
              <p className="text-lg text-accent font-semibold">{stylist.specialty}</p>
            </div>
            {relatedServices.length > 0 && (
              <div className={`transition-all duration-700 delay-400 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <h2 className="font-serif text-2xl font-semibold text-text-heading mb-4">Book {stylist.name.split(' ')[0]} for</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedServices.map(svc => (
                    <Link key={svc.id} to={`/services/${svc.id}`} className="bg-white rounded-xl p-4 shadow-sm border border-champagne-dark/10 hover:shadow-md transition-all group">
                      <div className="aspect-video rounded-lg overflow-hidden mb-3"><img src={svc.image} alt={svc.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" /></div>
                      <h3 className="font-semibold text-text-heading group-hover:text-accent transition-colors">{svc.title}</h3>
                      <p className="text-accent font-semibold mt-1 text-sm">{svc.price}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div className={`bg-accent rounded-2xl p-6 sm:p-8 text-center transition-all duration-700 delay-500 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <h2 className="font-serif text-2xl font-semibold text-white mb-2">Book with {stylist.name.split(' ')[0]}</h2>
              <p className="text-white/80 mb-5">Experience personalized styling from one of our best</p>
              <Link to="/" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-accent font-semibold rounded-full hover:bg-cream transition-all"><Calendar className="w-5 h-5" />Book Appointment</Link>
            </div>
          </div>
        </div>
      </div>
      <footer className="bg-[#2c1810] text-white py-8 mt-12"><div className="max-w-7xl mx-auto px-4 text-center"><Link to="/" className="font-serif text-2xl text-white">Lumière</Link><p className="text-white/50 mt-2 text-sm">© 2025 Lumière Salon & Spa</p></div></footer>
    </div>
  );
}
