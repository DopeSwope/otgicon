
import React, { useCallback, useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const DroneIcon = ({ className }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path d="M35 45 H65 V55 H35 Z" fill="currentColor" fillOpacity="0.9" />
    <circle cx="50" cy="55" r="4" fill="currentColor" />
    <path d="M35 45 L20 30" stroke="currentColor" strokeWidth="2" />
    <path d="M65 45 L80 30" stroke="currentColor" strokeWidth="2" />
    <path d="M35 55 L20 70" stroke="currentColor" strokeWidth="2" />
    <path d="M65 55 L80 70" stroke="currentColor" strokeWidth="2" />
    <motion.ellipse cx="20" cy="30" rx="12" ry="3" fill="currentColor" fillOpacity="0.6" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.15, ease: "linear" }} />
    <motion.ellipse cx="80" cy="30" rx="12" ry="3" fill="currentColor" fillOpacity="0.6" animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 0.15, ease: "linear" }} />
    <motion.ellipse cx="20" cy="70" rx="12" ry="3" fill="currentColor" fillOpacity="0.6" animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 0.15, ease: "linear" }} />
    <motion.ellipse cx="80" cy="70" rx="12" ry="3" fill="currentColor" fillOpacity="0.6" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.15, ease: "linear" }} />
  </svg>
);

function HeroSection() {
  const containerRef = useRef(null);
  const { scrollY } = useScroll();
  
  const scrollYTransform = useTransform(scrollY, [0, 400], [0, -200]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const scale = useTransform(scrollY, [0, 400], [1, 0.9]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 120, mass: 0.5 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  const handleMouseMove = useCallback((e) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const sensitivity = 0.8; 
    const x = (e.clientX - left - width / 2) * sensitivity;
    const y = (e.clientY - top - height / 2) * sensitivity;
    mouseX.set(x);
    mouseY.set(y);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  return (
    <section 
      id="home"
      ref={containerRef}
      className="relative min-h-[100dvh] w-full overflow-hidden bg-zinc-900 flex flex-col justify-center"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1603985585179-3d71c35a537c" 
          alt="Brand building background" 
          className="w-full h-full object-cover object-center" 
        />
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      <div className="relative z-20 h-full flex flex-col items-center justify-center px-4 sm:px-6 md:px-8 text-center pt-20 pb-16">
        <motion.div
          style={{ y: scrollYTransform, opacity, scale }}
          className="flex flex-col items-center w-full"
        >
          <motion.div
            style={{ x: springX, y: springY }}
            className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mb-4 sm:mb-6 text-red-500" 
          >
            <motion.div
              className="w-full h-full"
              animate={{ y: [-10, 10, -10] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <DroneIcon className="w-full h-full drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]" />
            </motion.div>
          </motion.div>

          <div className="max-w-7xl w-full">
            <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-bold text-white mb-6 md:mb-8 leading-[1.1] tracking-tight">
              TAKING YOUR STORIES, <br className="hidden sm:block"/> OFF THE GROUND.
            </h1>
            
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-white/90 font-light tracking-wide max-w-3xl mx-auto px-4">
              Visuals. Storytelling. Digital Presence.
            </p>
          </div>
        </motion.div>

        <motion.div 
          style={{ opacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.a 
            href="#services"
            animate={{ y: [0, 10, 0] }} 
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="block p-4 touch-friendly"
            aria-label="Scroll to services"
          >
            <ChevronDown size={36} className="text-white opacity-80 hover:text-red-400 transition-colors md:w-12 md:h-12" />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}

export default HeroSection;
