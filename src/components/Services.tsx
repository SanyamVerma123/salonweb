import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useInView } from '../hooks/useInView';
import { getServices, Service } from '../data/store';
import { CardStack, CardStackItem } from './ui/card-stack';
import { useState, useEffect } from 'react';
import { cn } from '../utils/cn';

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [cardDims, setCardDims] = useState({ width: 420, height: 400 });
  const { ref: headerRef, isInView: headerVisible } = useInView(0.2);
  const { ref: stackRef, isInView: stackVisible } = useInView(0.1);

  useEffect(() => { setServices(getServices()); }, []);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 360) setCardDims({ width: 230, height: 255 });
      else if (w < 430) setCardDims({ width: 260, height: 280 });
      else if (w < 520) setCardDims({ width: 290, height: 310 });
      else if (w < 640) setCardDims({ width: 320, height: 340 });
      else if (w < 768) setCardDims({ width: 360, height: 370 });
      else setCardDims({ width: 420, height: 400 });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const stackItems: CardStackItem[] = services.map(s => ({
    id: s.id,
    title: s.title,
    description: s.description,
    imageSrc: s.image,
    href: `/services/${s.id}`,
    tag: s.price,
  }));

  return (
    <section id="services" className="py-16 sm:py-24 bg-cream overflow-hidden" aria-labelledby="services-heading">
      <div ref={headerRef} className={cn('text-center max-w-2xl mx-auto mb-10 sm:mb-14 px-4 transition-all duration-1000', headerVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12')}>
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4"><Sparkles className="w-4 h-4" />Our Services</span>
        <h2 id="services-heading" className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-text-heading mb-3">Curated for Your <span className="gradient-text">Beauty</span></h2>
        <p className="text-text-body text-xs sm:text-sm md:text-base leading-relaxed">Swipe or click through our premium services. Each card links to full details and instant booking.</p>
      </div>

      <div ref={stackRef} className={cn('transition-all duration-1000', stackVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12')}>
        <div className="max-w-5xl mx-auto px-4">
          <CardStack
            items={stackItems}
            initialIndex={0}
            maxVisible={5}
            cardWidth={cardDims.width}
            cardHeight={cardDims.height}
            overlap={0.55}
            spreadDeg={cardDims.width < 260 ? 18 : cardDims.width < 320 ? 22 : cardDims.width < 380 ? 26 : 34}
            perspectivePx={900}
            depthPx={120}
            tiltXDeg={8}
            activeLiftPx={20}
            activeScale={1.04}
            inactiveScale={0.93}
            springStiffness={260}
            springDamping={26}
            loop
            autoAdvance
            intervalMs={4000}
            pauseOnHover
            showDots
            showArrows
          />
        </div>
      </div>

      <div className="text-center mt-10 px-4">
        <Link to="/services" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent text-white font-semibold rounded-full hover:bg-accent-dark transition-all hover:scale-105 hover:shadow-xl hover:shadow-accent/25 btn-glow">
          View All Services <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}
