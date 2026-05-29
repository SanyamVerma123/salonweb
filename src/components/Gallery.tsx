import { useState, useEffect } from 'react';
import { useInView } from '../hooks/useInView';
import { getGallery, GalleryImage } from '../data/store';
import { getSettings } from '../data/settings';
import { cn } from '../utils/cn';
import { ZoomParallax } from './ui/zoom-parallax';

export default function Gallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [centerId, setCenterId] = useState('');
  const { ref: headerRef, isInView: headerVisible } = useInView(0.2);

  const loadData = () => {
    setImages(getGallery());
    setCenterId(getSettings().galleryCenterImageId || '');
  };

  useEffect(() => {
    loadData();
    const update = () => loadData();
    window.addEventListener('lumiere_settings_changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('lumiere_settings_changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  // Put the featured (center) image at index 0 so ZoomParallax positions it in the center slot
  const orderedImages = (() => {
    if (!centerId) return images;
    const centerIdx = images.findIndex(img => img.id === centerId);
    if (centerIdx <= 0) return images; // already first or not found
    const reordered = [...images];
    const [centerImg] = reordered.splice(centerIdx, 1);
    reordered.unshift(centerImg);
    return reordered;
  })();

  const parallaxImages = orderedImages.map(img => ({ src: img.src, alt: img.alt }));

  return (
    <section id="gallery" className="bg-cream" aria-labelledby="gallery-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-8 overflow-hidden">
        <div ref={headerRef} className={cn('text-center max-w-2xl mx-auto mb-10 transition-all duration-1000', headerVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12')}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">Our Space</span>
          <h2 id="gallery-heading" className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-text-heading mb-4">A Sanctuary of <span className="gradient-text">Style</span></h2>
          <p className="text-text-body text-sm sm:text-base lg:text-lg leading-relaxed">Step inside our thoughtfully designed studio — warm tones, natural light, and modern aesthetics.</p>
        </div>
      </div>
      {parallaxImages.length > 0 && <ZoomParallax images={parallaxImages} />}
    </section>
  );
}
