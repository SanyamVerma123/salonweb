import { useState, useEffect } from 'react';
import { ArrowDown, Sparkles } from 'lucide-react';
import { scrollToSection } from '../utils/scroll';
import { getSettings, SiteSettings } from '../data/settings';

const HERO_IMAGES = [
  'https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1800',
  'https://images.pexels.com/photos/3065209/pexels-photo-3065209.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1800',
  'https://images.pexels.com/photos/1319460/pexels-photo-1319460.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1800',
  'https://images.pexels.com/photos/3738338/pexels-photo-3738338.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1800',
  'https://images.pexels.com/photos/3997379/pexels-photo-3997379.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1800',
];

export default function Hero() {
  const [settings, setSettings] = useState<SiteSettings>(getSettings());
  const [tick, setTick] = useState(0);
  const [currentImg, setCurrentImg] = useState(0);
  const [nextImg, setNextImg] = useState<number | null>(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const update = () => {
      setSettings(getSettings());
      setTick(t => t + 1);
    };
    window.addEventListener('lumiere_settings_changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('lumiere_settings_changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  // Cycle hero images every 5 seconds with a cross-fade
  useEffect(() => {
    const id = setInterval(() => {
      const next = (currentImg + 1) % HERO_IMAGES.length;
      setNextImg(next);
      setFading(true);
      setTimeout(() => {
        setCurrentImg(next);
        setNextImg(null);
        setFading(false);
      }, 1000);
    }, 5000);
    return () => clearInterval(id);
  }, [currentImg]);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, section: string) => {
    e.preventDefault(); scrollToSection(section);
  };

  return (
    <section id="home" className="relative min-h-[100svh] flex items-center justify-center overflow-hidden" aria-label="Hero section" key={`hero-${tick}`}>
      <div className="absolute inset-0">
        {/* Current image */}
        <img
          key={currentImg}
          src={HERO_IMAGES[currentImg]}
          alt="Professional hairstylist in a modern luxury salon"
          className="absolute inset-0 w-full h-full object-cover hero-bg-zoom"
          style={{ transition: 'opacity 1s ease', opacity: fading ? 0 : 1 }}
          loading="eager"
        />
        {/* Next image fades in */}
        {nextImg !== null && (
          <img
            key={`next-${nextImg}`}
            src={HERO_IMAGES[nextImg]}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ transition: 'opacity 1s ease', opacity: fading ? 1 : 0 }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#2c1810]/85 via-[#2c1810]/65 to-[#2c1810]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2c1810]/70 via-transparent to-[#2c1810]/30" />
      </div>
      <div className="absolute top-1/4 right-1/4 w-72 h-72 rounded-full bg-[#d4b87a]/15 blur-[120px] animate-float" />
      <div className="absolute bottom-1/3 left-1/6 w-56 h-56 rounded-full bg-[#e8b4b8]/10 blur-[100px] animate-float-delayed" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40 w-full">
        <div className="max-w-2xl">
          <div className="animate-fade-in-up opacity-0 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 mb-6 sm:mb-8">
            <Sparkles className="w-4 h-4 text-[#d4b87a]" />
            <span className="text-[#f0e6d4] text-sm font-medium tracking-wide">{settings.heroBadge}</span>
          </div>
          <h1 className="animate-fade-in-up opacity-0 animate-delay-100 font-serif text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-semibold leading-[1.1] mb-5">
            <span className="text-white">{settings.heroHeading1}</span><br />
            <span className="text-white">Meets </span><span className="text-[#d4b87a] italic">{settings.heroHeading2}</span>
          </h1>
          <p className="animate-fade-in-up opacity-0 animate-delay-200 text-white/80 text-sm sm:text-base lg:text-xl leading-relaxed mb-6 sm:mb-10 max-w-lg">{settings.heroSubheading}</p>
          <div className="animate-fade-in-up opacity-0 animate-delay-300 flex flex-col sm:flex-row gap-3 sm:gap-4">
            <a href="#booking" onClick={(e) => handleScroll(e, 'booking')} className="inline-flex items-center justify-center px-6 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-semibold tracking-wide rounded-full bg-accent text-white hover:bg-accent-dark transition-all duration-300 transform hover:scale-105 hover:shadow-xl hover:shadow-accent/30 active:scale-95 btn-glow">Book Your Experience</a>
            <a href="#services" onClick={(e) => handleScroll(e, 'services')} className="inline-flex items-center justify-center px-6 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-semibold tracking-wide rounded-full border-2 border-white/40 text-white hover:bg-white/10 hover:border-white/60 transition-all duration-300">Explore Services</a>
          </div>
          <div className="animate-fade-in-up opacity-0 animate-delay-400 mt-10 sm:mt-16 flex gap-6 sm:gap-12">
            {[{ value: '12+', label: 'Years' },{ value: '50k+', label: 'Clients' },{ value: '15', label: 'Stylists' }].map(stat => (
              <div key={stat.label} className="text-center sm:text-left"><div className="text-xl sm:text-3xl font-serif font-bold text-[#d4b87a]">{stat.value}</div><div className="text-xs sm:text-sm text-white/60 mt-1">{stat.label}</div></div>
            ))}
          </div>
        </div>
      </div>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-fade-in opacity-0 animate-delay-500">
        <a href="#services" onClick={(e) => handleScroll(e, 'services')} className="flex flex-col items-center gap-2 text-white/50 hover:text-white/80 transition-colors" aria-label="Scroll to services">
          <span className="text-xs tracking-widest uppercase">Discover</span><ArrowDown className="w-5 h-5 animate-bounce" />
        </a>
      </div>

      {/* Image indicator dots */}
      <div className="absolute bottom-8 right-6 flex gap-1.5 z-10">
        {HERO_IMAGES.map((_, i) => (
          <button
            key={i}
            onClick={() => { if (!fading) { setNextImg(i); setFading(true); setTimeout(() => { setCurrentImg(i); setNextImg(null); setFading(false); }, 1000); } }}
            className="transition-all duration-300 rounded-full"
            style={{ width: i === currentImg ? 20 : 6, height: 6, backgroundColor: i === currentImg ? '#d4b87a' : 'rgba(255,255,255,0.4)' }}
            aria-label={`Hero image ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
