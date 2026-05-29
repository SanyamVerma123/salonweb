'use client';

import { useScroll, useTransform, motion } from 'framer-motion';
import { useRef } from 'react';
import React from 'react';

interface ZoomParallaxImage {
  src: string;
  alt?: string;
}

interface ZoomParallaxProps {
  images: ZoomParallaxImage[];
}

// Each entry is a relative offset from flex-centered baseline (position: relative)
const POSITIONS: React.CSSProperties[] = [
  { height: '25vh', width: '25vw' },                                   // 0: center
  { top: '-30vh', left: '5vw',    height: '30vh', width: '35vw' },    // 1: upper area
  { top: '-10vh', left: '-25vw',  height: '45vh', width: '20vw' },    // 2: upper-left tall
  {               left: '27.5vw', height: '25vh', width: '25vw' },    // 3: right-center
  { top: '27.5vh', left: '5vw',   height: '25vh', width: '20vw' },   // 4: lower-right
  { top: '27.5vh', left: '-22.5vw', height: '25vh', width: '20vw' }, // 5: lower-left
  { top: '27.5vh', left: '27.5vw',  height: '25vh', width: '20vw' }, // 6: lower-far-right
];

export function ZoomParallax({ images }: ZoomParallaxProps) {
  const container = useRef(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start start', 'end end'],
  });

  const s4 = useTransform(scrollYProgress, [0, 1], [1, 4]);
  const s5 = useTransform(scrollYProgress, [0, 1], [1, 5]);
  const s6 = useTransform(scrollYProgress, [0, 1], [1, 6]);
  const s8 = useTransform(scrollYProgress, [0, 1], [1, 8]);
  const s9 = useTransform(scrollYProgress, [0, 1], [1, 9]);

  const scales = [s4, s5, s6, s5, s6, s8, s9];

  return (
    <div ref={container} className="relative h-[300vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        {images.map(({ src, alt }, index) => {
          const scaleVal = scales[index % scales.length];
          const pos = POSITIONS[index] ?? POSITIONS[0];

          return (
            <motion.div
              key={index}
              style={{ scale: scaleVal }}
              className="absolute top-0 flex h-full w-full items-center justify-center"
            >
              <div className="relative" style={pos}>
                <img
                  src={src || '/placeholder.svg'}
                  alt={alt || `Gallery image ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
