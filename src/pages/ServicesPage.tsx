import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, Filter, Clock, IndianRupee, Sparkles } from 'lucide-react';
import { getServices, Service } from '../data/store';
import { cn } from '../utils/cn';

const categories = [
  { id: 'all', label: 'All' }, { id: 'hair', label: 'Hair' }, { id: 'beauty', label: 'Beauty' }, { id: 'spa', label: 'Spa' }, { id: 'bridal', label: 'Bridal' },
];

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => { setServices(getServices()); setTimeout(() => setIsLoaded(true), 100); }, []);

  const filtered = services.filter(s => {
    const cat = activeCategory === 'all' || s.category === activeCategory;
    const search = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return cat && search;
  });

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-[#2c1810] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link to="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-6 text-sm"><ArrowLeft className="w-5 h-5" />Back to Home</Link>
          <h1 className={cn("font-serif text-3xl sm:text-5xl font-semibold transition-all duration-700", isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4")}>Our Services</h1>
          <p className={cn("text-white/70 mt-2 text-lg transition-all duration-700 delay-100", isLoaded ? "opacity-100" : "opacity-0")}>Discover our complete range of premium beauty services</p>
        </div>
      </header>
      <div className="sticky top-0 z-40 bg-white border-b border-champagne-dark/15 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-light" />
              <input type="text" placeholder="Search services..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-full bg-cream border border-champagne-dark/20 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-sm" />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className={cn('px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all', activeCategory === cat.id ? 'bg-accent text-white' : 'bg-champagne-light text-text-body hover:bg-champagne')}>{cat.label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <p className="text-text-muted mb-6 text-sm">{filtered.length} service{filtered.length !== 1 ? 's' : ''} found</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((svc, i) => (
            <Link key={svc.id} to={`/services/${svc.id}`} className={cn('group bg-white rounded-2xl overflow-hidden border border-champagne-dark/10 card-hover', isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')} style={{ transitionDelay: `${Math.min(i * 50, 500)}ms`, transitionDuration: '500ms', transitionProperty: 'opacity, transform' }}>
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={svc.image} alt={svc.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                {svc.popular && <span className="absolute top-3 left-3 px-2.5 py-1 bg-gold text-white text-xs font-semibold rounded-full flex items-center gap-1 shadow-lg"><Sparkles className="w-3 h-3" />Popular</span>}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2c1810]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <div className="p-5">
                <span className="text-xs font-semibold text-accent uppercase tracking-wider">{svc.category}</span>
                <h3 className="font-serif text-xl font-semibold text-text-heading mt-1 mb-1.5 group-hover:text-accent transition-colors">{svc.title}</h3>
                <p className="text-text-muted text-sm line-clamp-2 mb-3">{svc.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-champagne-dark/10">
                  <div className="flex items-center gap-0.5 text-accent font-bold"><IndianRupee className="w-4 h-4" />{svc.priceValue.toLocaleString('en-IN')}</div>
                  <div className="flex items-center gap-1 text-text-light text-sm"><Clock className="w-4 h-4" />{svc.duration}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-16"><Filter className="w-16 h-16 text-champagne-dark mx-auto mb-4" /><h3 className="font-serif text-2xl text-text-heading mb-2">No services found</h3><p className="text-text-muted">Try adjusting your search or filters</p><button onClick={() => { setSearchQuery(''); setActiveCategory('all'); }} className="mt-4 px-4 py-2 text-sm text-accent hover:bg-accent/10 rounded-full transition-all">Clear filters</button></div>
        )}
      </div>
      <div className="bg-accent py-12">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="font-serif text-3xl text-white mb-4">Can't decide?</h2>
          <p className="text-white/80 mb-6">Book a free consultation and let our experts recommend the perfect services for you.</p>
          <Link to="/" className="inline-flex items-center justify-center px-8 py-4 bg-white text-accent font-semibold rounded-full hover:bg-cream transition-all hover:scale-105">Book Free Consultation</Link>
        </div>
      </div>
      <footer className="bg-[#2c1810] text-white py-8"><div className="max-w-7xl mx-auto px-4 text-center"><Link to="/" className="font-serif text-2xl text-white">Lumière</Link><p className="text-white/50 mt-2 text-sm">© 2025 Lumière Salon & Spa</p></div></footer>
    </div>
  );
}
