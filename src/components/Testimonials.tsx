import { useState, useEffect, useCallback, useRef } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { useInView } from '../hooks/useInView';
import { cn } from '@/lib/utils';

const SQRT_5000 = Math.sqrt(5000);

const staggerTestimonials = [
  { tempId: 0, testimonial: "Lumière completely transformed my look. I walked out feeling like a celebrity!", by: "Sneha G., Regular Client – Mumbai", imgSrc: "https://images.pexels.com/photos/7752791/pexels-photo-7752791.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
  { tempId: 1, testimonial: "My bridal look was absolutely flawless. Sangeet, mehendi, reception — every one perfect!", by: "Ritika P., Bridal Client – Delhi", imgSrc: "https://images.pexels.com/photos/7752818/pexels-photo-7752818.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
  { tempId: 2, testimonial: "3 years as a member and the keratin treatments have completely changed my hair's health.", by: "Deepika M., Monthly Member – Bangalore", imgSrc: "https://images.pexels.com/photos/7752808/pexels-photo-7752808.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
  { tempId: 3, testimonial: "Found via a friend's recommendation. Now a client for life. Worth every rupee!", by: "Aisha K., First-Time Client – Hyderabad", imgSrc: "https://images.pexels.com/photos/7752809/pexels-photo-7752809.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
  { tempId: 4, testimonial: "Priya's precision cuts are next-level. I always get compliments after visiting Lumière.", by: "Neha S., Corporate Professional – Pune", imgSrc: "https://images.pexels.com/photos/3992856/pexels-photo-3992856.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
  { tempId: 5, testimonial: "The spa treatments here are heavenly. My go-to place whenever I need to de-stress.", by: "Kavya R., Wellness Enthusiast – Chennai", imgSrc: "https://images.pexels.com/photos/3993458/pexels-photo-3993458.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
  { tempId: 6, testimonial: "Ananya's balayage work is unmatched. My friends always ask who does my hair colour!", by: "Meera T., Colour Client – Mumbai", imgSrc: "https://images.pexels.com/photos/8834020/pexels-photo-8834020.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
  { tempId: 7, testimonial: "If I could give them 11 stars, I'd give 12. The best salon in India. Period.", by: "Aditi V., Fashion Blogger – Delhi", imgSrc: "https://images.pexels.com/photos/3993290/pexels-photo-3993290.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
  { tempId: 8, testimonial: "The mehendi and nail art for my sister's wedding was absolutely stunning!", by: "Roshni J., Event Client – Jaipur", imgSrc: "https://images.pexels.com/photos/8468140/pexels-photo-8468140.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=150&w=150" },
];

function TestimonialCard({ position, testimonial, handleMove, cardSize }: { position: number; testimonial: typeof staggerTestimonials[0]; handleMove: (s: number) => void; cardSize: number }) {
  const isCenter = position === 0;
  return (
    <div onClick={() => handleMove(position)} className={cn(
      "absolute left-1/2 top-1/2 cursor-pointer border-2 p-4 sm:p-7 transition-all duration-500 ease-in-out",
      isCenter ? "z-10 bg-accent border-accent" : "z-0 bg-white border-champagne-dark/20 hover:border-accent/40"
    )} style={{
      width: cardSize, height: cardSize,
      clipPath: `polygon(40px 0%, calc(100% - 40px) 0%, 100% 40px, 100% 100%, calc(100% - 40px) 100%, 40px 100%, 0 100%, 0 0)`,
      transform: `translate(-50%, -50%) translateX(${(cardSize / 1.5) * position}px) translateY(${isCenter ? -65 : position % 2 ? 15 : -15}px) rotate(${isCenter ? 0 : position % 2 ? 2.5 : -2.5}deg)`,
      boxShadow: isCenter ? "0px 8px 0px 4px rgba(158,123,90,0.2)" : "0px 2px 10px rgba(0,0,0,0.05)"
    }}>
      <span className="absolute block origin-top-right rotate-45" style={{ right: -2, top: 40, width: SQRT_5000, height: 2, backgroundColor: isCenter ? 'rgba(255,255,255,0.3)' : 'rgba(158,123,90,0.15)' }} />
      <img src={testimonial.imgSrc} alt={testimonial.by.split(',')[0]} className="mb-2 h-10 w-9 sm:h-12 sm:w-10 object-cover object-top rounded-sm" style={{ boxShadow: isCenter ? "3px 3px 0px rgba(255,255,255,0.2)" : "3px 3px 0px rgba(158,123,90,0.1)" }} />
      <h3 className={cn("text-xs sm:text-sm font-medium leading-snug line-clamp-4", isCenter ? "text-white" : "text-text-heading")}>"{testimonial.testimonial}"</h3>
      <p className={cn("absolute bottom-4 left-4 right-4 sm:bottom-7 sm:left-7 sm:right-7 text-[10px] sm:text-xs italic", isCenter ? "text-white/80" : "text-text-muted")}>- {testimonial.by}</p>
    </div>
  );
}

export default function Testimonials() {
  const [cardSize, setCardSize] = useState(365);
  const [testimonialsList, setTestimonialsList] = useState(staggerTestimonials);
  const [paused, setPaused] = useState(false);
  const { ref: sectionRef, isInView: sectionVisible } = useInView(0.1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleMove = useCallback((steps: number) => {
    setTestimonialsList(prev => {
      const l = [...prev];
      if (steps > 0) { for (let i = steps; i > 0; i--) { const it = l.shift(); if (!it) return prev; l.push({ ...it, tempId: Math.random() }); } }
      else { for (let i = steps; i < 0; i++) { const it = l.pop(); if (!it) return prev; l.unshift({ ...it, tempId: Math.random() }); } }
      return l;
    });
  }, []);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setCardSize(w < 380 ? 210 : w < 480 ? 230 : w < 640 ? 260 : 340);
    };
    update(); window.addEventListener("resize", update); return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (paused) return;
    intervalRef.current = setInterval(() => handleMove(1), 4000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [paused, handleMove]);

  return (
    <section id="testimonials" className="py-16 sm:py-24 bg-surface-warm overflow-hidden" aria-labelledby="testimonials-heading" ref={sectionRef}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={cn('text-center max-w-2xl mx-auto mb-8 sm:mb-12 transition-all duration-1000', sectionVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12')}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4"><Star className="w-4 h-4 fill-accent" />Testimonials</span>
          <h2 id="testimonials-heading" className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-text-heading mb-4">Words from Our <span className="gradient-text">Guests</span></h2>
          <p className="text-text-body text-sm sm:text-base lg:text-lg leading-relaxed">Don't just take our word for it — hear what our clients have to say.</p>
        </div>
      </div>
      <div
        className={cn("relative w-full overflow-hidden transition-all duration-1000", sectionVisible ? 'opacity-100' : 'opacity-0')}
        style={{ height: cardSize + 180 }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {testimonialsList.map((t, i) => {
          const pos = testimonialsList.length % 2 ? i - (testimonialsList.length + 1) / 2 : i - testimonialsList.length / 2;
          return <TestimonialCard key={t.tempId} testimonial={t} handleMove={handleMove} position={pos} cardSize={cardSize} />;
        })}
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 flex -translate-x-1/2 gap-3">
          <button onClick={() => handleMove(-1)} className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white border border-champagne-dark/20 shadow-sm hover:bg-accent hover:text-white hover:border-accent transition-all text-text-heading" aria-label="Previous"><ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" /></button>
          <button onClick={() => handleMove(1)} className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white border border-champagne-dark/20 shadow-sm hover:bg-accent hover:text-white hover:border-accent transition-all text-text-heading" aria-label="Next"><ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" /></button>
        </div>
      </div>
    </section>
  );
}
