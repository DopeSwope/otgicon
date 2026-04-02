import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Play, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

// Helper to ensure correct YouTube embed URL from a full URL
const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  
  // If already an embed URL, return it
  if (url.includes('youtube.com/embed/')) return url;
  
  // Handle YouTube Shorts
  if (url.includes('youtube.com/shorts/')) {
      const shortsId = url.split('shorts/')[1].split('?')[0];
      return `https://www.youtube.com/embed/${shortsId}?autoplay=1`;
  }
  
  // Extract ID from various YouTube URL formats
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}?autoplay=1`;
  }
  
  return url;
};

const PortfolioModal = ({ 
  isOpen, 
  onClose, 
  project, 
  onBookClick, 
  onNavigate, 
  hasPrev, 
  hasNext,
  currentIndex,
  totalItems 
}) => {
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const modalContentRef = useRef(null);

  // Global Event Listener for closing on navigation or other modal opens
  useEffect(() => {
    if (isOpen) {
      // 1. Announce this modal is open
      const openEvent = new CustomEvent('modal-opened', { detail: { source: 'portfolio' } });
      window.dispatchEvent(openEvent);

      // 2. Define handler for external events
      const handleExternalClose = (e) => {
        // If navigation occurs, always close
        if (e.type === 'navigation-occurred') {
          onClose();
          return;
        }

        // If another modal opens (and it's not this one), close
        if (e.type === 'modal-opened' && e.detail?.source !== 'portfolio') {
          onClose();
        }
      };

      // 3. Add Listeners
      window.addEventListener('navigation-occurred', handleExternalClose);
      window.addEventListener('modal-opened', handleExternalClose);

      return () => {
        window.removeEventListener('navigation-occurred', handleExternalClose);
        window.removeEventListener('modal-opened', handleExternalClose);
      };
    }
  }, [isOpen, onClose]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      
      if (e.key === 'ArrowLeft') {
        if (hasPrev) onNavigate('prev');
      } else if (e.key === 'ArrowRight') {
        if (hasNext) onNavigate('next');
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, hasPrev, hasNext, onNavigate, onClose]);

  // Body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Touch handlers for swipe
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && hasNext) {
      onNavigate('next');
    }
    if (isRightSwipe && hasPrev) {
      onNavigate('prev');
    }
  };

  if (!isOpen || !project) return null;

  // Video Type Detection Logic
  const isVideoType = project.type === 'video';
  const hasVideoId = Boolean(project.videoId);
  const hasVideoUrl = Boolean(project.videoUrl);

  // Determine the final embed URL for the iframe
  let finalEmbedUrl = null;
  let isYouTube = false;

  if (hasVideoId) {
    // Priority: Direct Video ID
    finalEmbedUrl = `https://www.youtube.com/embed/${project.videoId}?autoplay=1`;
    isYouTube = true;
  } else if (hasVideoUrl) {
    // Fallback: Parse URL
    if (project.videoUrl.includes('youtube') || project.videoUrl.includes('youtu.be')) {
      finalEmbedUrl = getYouTubeEmbedUrl(project.videoUrl);
      isYouTube = true;
    }
  }

  const isVideo = isVideoType && (hasVideoId || hasVideoUrl);
  const showIframe = Boolean(finalEmbedUrl);

  // Animation variants
  const contentVariants = {
    hidden: { opacity: 0, x: 0 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: 0, transition: { duration: 0.2 } }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
      >
        {/* Navigation Buttons - Desktop */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 md:px-12 pointer-events-none z-50">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate('prev');
            }}
            disabled={!hasPrev}
            className={cn(
              "pointer-events-auto p-3 rounded-full bg-black/50 border border-white/10 text-white transition-all duration-200 backdrop-blur-sm",
              hasPrev 
                ? "hover:bg-white hover:text-black hover:scale-110 active:scale-95 cursor-pointer" 
                : "opacity-30 cursor-not-allowed"
            )}
            aria-label="Previous project"
          >
            <ChevronLeft size={32} />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigate('next');
            }}
            disabled={!hasNext}
            className={cn(
              "pointer-events-auto p-3 rounded-full bg-black/50 border border-white/10 text-white transition-all duration-200 backdrop-blur-sm",
              hasNext 
                ? "hover:bg-white hover:text-black hover:scale-110 active:scale-95 cursor-pointer" 
                : "opacity-30 cursor-not-allowed"
            )}
            aria-label="Next project"
          >
            <ChevronRight size={32} />
          </button>
        </div>

        <motion.div
          key={project.id}
          variants={contentVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          ref={modalContentRef}
          className="relative w-full max-w-6xl bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/50 flex flex-col md:flex-row max-h-[85vh] md:max-h-[80vh]"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 text-white/70 hover:bg-white hover:text-black transition-all duration-300 backdrop-blur-sm border border-white/10"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

          {/* Media Section */}
          <div 
            className={cn(
              "w-full md:w-[65%] h-[40vh] md:h-auto bg-[#000] relative group flex items-center justify-center select-none",
              showIframe ? "md:min-h-[400px]" : ""
            )}
          >
            {showIframe ? (
               <iframe 
                className="w-full h-full" 
                src={finalEmbedUrl}
                title={project.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                allowFullScreen
              ></iframe>
            ) : isVideo ? (
              <video
                src={project.videoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain bg-black"
                poster={project.image}
              >
                Your browser does not support the video tag.
              </video>
            ) : (
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-contain bg-black/20"
                draggable={false}
              />
            )}
            
            {/* Type Indicator */}
            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-xs font-medium text-white/90 z-10 pointer-events-none">
                {project.type === 'video' ? <Play size={12} fill="currentColor" /> : <ImageIcon size={12} />}
                <span className="uppercase tracking-wider">{project.type || 'Photo'}</span>
            </div>

            {/* Counter Display for Mobile (Overlay) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 md:hidden px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-xs font-medium text-white/80 border border-white/10">
              {currentIndex + 1} of {totalItems}
            </div>
          </div>

          {/* Content Section */}
          <div className="w-full md:w-[35%] p-6 md:p-8 flex flex-col relative overflow-y-auto bg-[#0a0a0a]">
             {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C41E3A]/10 rounded-full blur-[80px] pointer-events-none" />
            
            <div className="relative z-10 flex flex-col h-full">
              <div className="w-12 h-1 bg-gradient-to-r from-[#C41E3A] to-orange-500 rounded-full mb-6" />
              
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 leading-tight">
                {project.title}
              </h2>
              
              <p className="text-white/60 text-base md:text-lg leading-relaxed mb-8 flex-grow">
                {project.description}
              </p>

              <div className="mt-auto space-y-6">
                {/* Counter Display for Desktop */}
                <div className="hidden md:flex items-center justify-between text-sm text-white/30 border-t border-white/10 pt-4">
                  <span>Project ID: {project.id}</span>
                  <span>{currentIndex + 1} / {totalItems}</span>
                </div>

                <button
                  onClick={onBookClick}
                  className="w-full py-4 px-6 rounded-xl bg-white text-black font-bold text-base uppercase tracking-wider hover:bg-[#C41E3A] hover:text-white transition-all duration-300 shadow-lg flex items-center justify-center gap-2 group"
                >
                  <Calendar className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Book This Style
                </button>
                <p className="text-center text-white/30 text-xs">
                  Available for booking in {project.date}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PortfolioModal;