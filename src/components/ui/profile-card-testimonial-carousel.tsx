"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, MessageCircle, UserCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getStylists, Stylist } from "@/data/store";
import { cn } from "@/lib/utils";

interface Testimonial {
  name: string;
  title: string;
  description: string;
  imageUrl: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  href?: string;
}

export interface TestimonialCarouselProps {
  className?: string;
}

export function TestimonialCarousel({ className }: TestimonialCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const stylists = getStylists();
    const items: Testimonial[] = stylists.map((s: Stylist) => ({
      name: s.name,
      title: `${s.role} · ${s.specialty}`,
      description: s.bio,
      imageUrl: s.image,
      twitterUrl: s.instagram,
      linkedinUrl: "#",
      href: `/stylist/${s.id}`,
    }));
    setTestimonials(items);
  }, []);

  useEffect(() => {
    if (!testimonials.length || paused) return;
    intervalRef.current = setInterval(() => {
      setCurrentIndex(i => (i + 1) % testimonials.length);
    }, 4000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [testimonials.length, paused]);

  if (testimonials.length === 0) return null;

  const handleNext = () => setCurrentIndex((i) => (i + 1) % testimonials.length);
  const handlePrevious = () => setCurrentIndex((i) => (i - 1 + testimonials.length) % testimonials.length);

  const currentTestimonial = testimonials[currentIndex];

  const socialIcons = [
    { icon: MessageCircle, url: currentTestimonial.twitterUrl, label: "Instagram" },
    { icon: UserCircle, url: currentTestimonial.linkedinUrl, label: "Profile" },
  ].filter(s => s.url);

  return (
    <div
      className={cn("w-full max-w-5xl mx-auto px-4", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Desktop layout */}
      <div className='hidden md:flex relative items-center'>
        <div className='w-[420px] h-[420px] rounded-3xl overflow-hidden bg-champagne-light flex-shrink-0'>
          <AnimatePresence mode='wait'>
            <motion.div key={currentTestimonial.imageUrl} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: "easeInOut" }} className='w-full h-full'>
              <img src={currentTestimonial.imageUrl} alt={currentTestimonial.name} className='w-full h-full object-cover' draggable={false} />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className='bg-white rounded-3xl shadow-2xl shadow-champagne-dark/15 p-8 ml-[-80px] z-10 max-w-xl flex-1 border border-champagne-dark/10'>
          <AnimatePresence mode='wait'>
            <motion.div key={currentTestimonial.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: "easeInOut" }}>
              <div className='mb-6'>
                <h2 className='text-2xl font-serif font-bold text-text-heading mb-2'>{currentTestimonial.name}</h2>
                <p className='text-sm font-medium text-accent'>{currentTestimonial.title}</p>
              </div>
              <p className='text-text-body text-base leading-relaxed mb-8'>"{currentTestimonial.description}"</p>
              <div className='flex space-x-3'>
                {socialIcons.map(({ icon: IconComponent, url, label }) => (
                  <a key={label} href={url || "#"} target='_blank' rel='noopener noreferrer' className='w-11 h-11 bg-text-heading rounded-full flex items-center justify-center transition-all hover:bg-accent hover:scale-105' aria-label={label}>
                    <IconComponent className='w-5 h-5 text-white' />
                  </a>
                ))}
              </div>
              {currentTestimonial.href && (
                <Link to={currentTestimonial.href} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-accent-dark transition-colors">
                  View Full Profile <ExternalLink className="w-4 h-4" />
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile layout */}
      <div className='md:hidden max-w-xs mx-auto text-center'>
        <div className='w-full aspect-square bg-champagne-light rounded-3xl overflow-hidden mb-5'>
          <AnimatePresence mode='wait'>
            <motion.div key={currentTestimonial.imageUrl} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: "easeInOut" }} className='w-full h-full'>
              <img src={currentTestimonial.imageUrl} alt={currentTestimonial.name} className='w-full h-full object-cover' draggable={false} />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className='px-2'>
          <AnimatePresence mode='wait'>
            <motion.div key={currentTestimonial.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: "easeInOut" }}>
              <h2 className='text-lg font-serif font-bold text-text-heading mb-1'>{currentTestimonial.name}</h2>
              <p className='text-xs font-medium text-accent mb-3'>{currentTestimonial.title}</p>
              <p className='text-text-body text-sm leading-relaxed mb-5'>"{currentTestimonial.description}"</p>
              <div className='flex justify-center space-x-3 mb-2'>
                {socialIcons.map(({ icon: IconComponent, url, label }) => (
                  <a key={label} href={url || "#"} target='_blank' rel='noopener noreferrer' className='w-10 h-10 bg-text-heading rounded-full flex items-center justify-center transition-all hover:bg-accent' aria-label={label}><IconComponent className='w-4 h-4 text-white' /></a>
                ))}
              </div>
              {currentTestimonial.href && (
                <Link to={currentTestimonial.href} className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-accent">View Full Profile <ExternalLink className="w-3 h-3" /></Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom navigation */}
      <div className='flex justify-center items-center gap-4 mt-6'>
        <button onClick={handlePrevious} aria-label='Previous' className='w-10 h-10 rounded-full bg-champagne-light border border-champagne-dark/20 shadow-sm flex items-center justify-center hover:bg-champagne transition-colors'><ChevronLeft className='w-5 h-5 text-text-heading' /></button>
        <div className='flex gap-2'>
          {testimonials.map((_, i) => (
            <button key={i} onClick={() => setCurrentIndex(i)} className={cn("h-2 rounded-full transition-all", i === currentIndex ? "w-8 bg-accent" : "w-2 bg-champagne-dark/30")} aria-label={`Go to slide ${i + 1}`} />
          ))}
        </div>
        <button onClick={handleNext} aria-label='Next' className='w-10 h-10 rounded-full bg-champagne-light border border-champagne-dark/20 shadow-sm flex items-center justify-center hover:bg-champagne transition-colors'><ChevronRight className='w-5 h-5 text-text-heading' /></button>
      </div>
    </div>
  );
}
