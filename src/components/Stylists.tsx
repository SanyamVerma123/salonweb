import { useInView } from '../hooks/useInView';
import { cn } from '@/lib/utils';
import { TestimonialCarousel } from './ui/profile-card-testimonial-carousel';
import { Star } from 'lucide-react';

export default function Stylists() {
  const { ref: sectionRef, isInView: sectionVisible } = useInView(0.1);

  return (
    <section id="stylists" className="py-20 sm:py-28 bg-surface-warm overflow-hidden" aria-labelledby="stylists-heading" ref={sectionRef}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={cn('text-center max-w-2xl mx-auto mb-12 sm:mb-16 transition-all duration-1000', sectionVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12')}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4"><Star className="w-4 h-4 fill-accent" />Our Team</span>
          <h2 id="stylists-heading" className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-text-heading mb-4">Meet the <span className="gradient-text">Artists</span></h2>
          <p className="text-text-body text-sm sm:text-base lg:text-lg leading-relaxed">Our passionate team brings creativity, precision, and warmth to every appointment.</p>
        </div>
      </div>
      <div className={cn('transition-all duration-1000 delay-200', sectionVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8')}>
        <TestimonialCarousel />
      </div>
    </section>
  );
}
