import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

function PortfolioDetail({ category, onBack }) {
  const { toast } = useToast();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  
  const autoScrollTimer = useRef(null);
  const inactivityTimer = useRef(null);

  const handleStartProject = () => {
    toast({
      title: "Request Sent!",
      description: "Thanks for your interest! We'll be in touch soon!",
    });
  };

  // Next project logic wrapped in useCallback for dependencies
  const nextProject = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % category.projects.length);
  }, [category.projects.length]);

  const prevProject = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + category.projects.length) % category.projects.length);
  }, [category.projects.length]);

  // Pause auto-scroll on interaction
  const pauseAutoScroll = useCallback(() => {
    setIsAutoScrolling(false);
    
    // Clear existing inactivity timer
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    
    // Restart auto-scroll after 3 seconds of inactivity
    inactivityTimer.current = setTimeout(() => {
      setIsAutoScrolling(true);
    }, 3000);
  }, []);

  const handleManualNext = () => {
    pauseAutoScroll();
    nextProject();
  };

  const handleManualPrev = () => {
    pauseAutoScroll();
    prevProject();
  };

  // Setup auto-scroll interval
  useEffect(() => {
    if (isAutoScrolling) {
      autoScrollTimer.current = setInterval(() => {
        nextProject();
      }, 5000);
    }

    return () => {
      if (autoScrollTimer.current) clearInterval(autoScrollTimer.current);
    };
  }, [isAutoScrolling, nextProject]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (autoScrollTimer.current) clearInterval(autoScrollTimer.current);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') handleManualNext();
      if (e.key === 'ArrowLeft') handleManualPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleManualNext, handleManualPrev]);

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.95
    })
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset, velocity) => {
    return Math.abs(offset) * velocity;
  };

  const currentProject = category.projects[currentIndex];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-6xl mx-auto bg-black border border-white/10 rounded-xl overflow-hidden shadow-2xl relative flex flex-col min-h-[800px]"
    >
      <div className="p-8 md:p-12 flex flex-col flex-grow">
        {/* Header Navigation */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6 z-10 relative">
          <button 
            onClick={onBack}
            className="flex items-center text-white/60 hover:text-white transition-colors group"
          >
            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Portfolio
          </button>

          <button
            onClick={handleStartProject}
            className="bg-[#C41E3A] text-white px-8 py-3 rounded-lg font-bold text-lg shadow-lg hover:shadow-red-900/50 hover:scale-105 transition-all duration-300"
          >
            Start a Project Like This
          </button>
        </div>

        {/* Title Section */}
        <div className="mb-8 z-10 relative">
          <div className="flex items-center gap-4 mb-4">
            <category.icon size={40} className="text-[#C41E3A]" />
            <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">{category.title}</h2>
          </div>
          <p className="text-xl text-white/80 max-w-2xl">{category.description}</p>
          <div className="h-1 w-24 bg-[#C41E3A] mt-6"></div>
        </div>

        {/* Carousel Container */}
        <div 
          className="relative flex-grow flex items-center justify-center overflow-hidden rounded-xl bg-white/5 border border-white/10 group"
          onMouseEnter={pauseAutoScroll}
          onMouseLeave={() => {
             // Resume immediately if mouse leaves, or let the inactivity timer handle it if needed. 
             // Logic requirement said "resume after 3 seconds of no interaction". 
             // If we treat hover as continuous interaction, we can restart the timer on leave.
             if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
             inactivityTimer.current = setTimeout(() => setIsAutoScrolling(true), 3000);
          }}
        >
          
          {/* Navigation Arrows */}
          <button 
            onClick={handleManualPrev}
            className="absolute left-4 z-20 p-4 rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-[#C41E3A] transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#C41E3A] hidden md:block"
            aria-label="Previous project"
          >
            <ChevronLeft size={32} />
          </button>

          <button 
            onClick={handleManualNext}
            className="absolute right-4 z-20 p-4 rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-[#C41E3A] transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#C41E3A] hidden md:block"
            aria-label="Next project"
          >
            <ChevronRight size={32} />
          </button>

          {/* Project Display */}
          <div className="w-full h-[500px] relative overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={currentIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "spring", stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 }
                }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={1}
                onDragStart={pauseAutoScroll}
                onDragEnd={(e, { offset, velocity }) => {
                  pauseAutoScroll(); // Ensure pause on drag end as well to reset timer
                  const swipe = swipePower(offset.x, velocity.x);
                  if (swipe < -swipeConfidenceThreshold) {
                    handleManualNext();
                  } else if (swipe > swipeConfidenceThreshold) {
                    handleManualPrev();
                  }
                }}
                className="absolute w-full h-full flex flex-col cursor-grab active:cursor-grabbing"
              >
                <img 
                  src={currentProject.image} 
                  alt={currentProject.title}
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
                
                {/* Overlay Text */}
                <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black via-black/80 to-transparent p-8 md:p-12">
                   <h3 className="text-3xl md:text-4xl font-bold text-white mb-2">{currentProject.title}</h3>
                   <p className="text-white/70 text-lg">{currentProject.description}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile Navigation & Indicators */}
        <div className="mt-6 flex flex-col items-center gap-6">
           {/* Mobile Arrows */}
           <div className="flex items-center gap-8 md:hidden">
              <button 
                onClick={handleManualPrev}
                className="p-3 rounded-full bg-white/10 text-white hover:bg-[#C41E3A] transition-colors"
              >
                <ChevronLeft size={24} />
              </button>
              <span className="text-white/60 font-medium font-mono">
                {String(currentIndex + 1).padStart(2, '0')} / {String(category.projects.length).padStart(2, '0')}
              </span>
              <button 
                onClick={handleManualNext}
                className="p-3 rounded-full bg-white/10 text-white hover:bg-[#C41E3A] transition-colors"
              >
                <ChevronRight size={24} />
              </button>
           </div>

           {/* Progress Dots */}
           <div className="flex gap-3">
             {category.projects.map((_, idx) => (
               <button
                 key={idx}
                 onClick={() => {
                   pauseAutoScroll();
                   setDirection(idx > currentIndex ? 1 : -1);
                   setCurrentIndex(idx);
                 }}
                 className={`h-2 rounded-full transition-all duration-300 ${
                   idx === currentIndex ? 'w-8 bg-[#C41E3A]' : 'w-2 bg-white/20 hover:bg-white/40'
                 }`}
                 aria-label={`Go to project ${idx + 1}`}
               />
             ))}
           </div>
        </div>

      </div>
    </motion.div>
  );
}

export default PortfolioDetail;