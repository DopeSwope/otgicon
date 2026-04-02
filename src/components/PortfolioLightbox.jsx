
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, animate } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, AlertTriangle, RefreshCw } from 'lucide-react';
import ReactPlayer from 'react-player';
import { supabase } from '@/lib/customSupabaseClient';

export default function PortfolioLightbox({ item, items, isOpen, onClose }) {
  const [activeItem, setActiveItem] = useState(null);
  const [itemsList, setItemsList] = useState([]);
  const [direction, setDirection] = useState(0);
  const [mediaError, setMediaError] = useState(false);
  
  const modalRef = useRef(null);

  // Drag and Swipe State
  const dragX = useMotionValue(0);
  const isDragging = useRef(false);
  const startX = useRef(0);

  useEffect(() => {
    let isMounted = true;

    if (isOpen && item) {
      setActiveItem(item);
      setDirection(0);
      setMediaError(false);

      if (items?.length > 0) {
        setItemsList(items);
      } else {
        const fetchItems = async () => {
          try {
            const { data } = await supabase
              .from('portfolio_projects')
              .select('*')
              .eq('is_published', true)
              .order('media_order', { ascending: true })
              .order('display_order', { ascending: true })
              .order('created_at', { ascending: false });
            
            if (data && isMounted) {
              setItemsList(data);
            }
          } catch (error) {
            console.error('[PortfolioLightbox] Error fetching portfolio items:', error);
          }
        };
        fetchItems();
      }
    } else {
      setActiveItem(null);
      setItemsList([]);
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, item, items]);

  const totalItems = itemsList.length;
  const hasNavigation = totalItems > 1;
  const currentIndex = activeItem && itemsList ? itemsList.findIndex(i => i.id === activeItem.id) : -1;

  const navigateItem = useCallback((dir) => {
    if (!hasNavigation) return;
    setDirection(dir);
    setMediaError(false);
    
    setActiveItem(prev => {
      if (!prev || totalItems <= 1) return prev;
      const idx = itemsList.findIndex(i => i.id === prev.id);
      const nextIdx = dir > 0 ? (idx + 1) % totalItems : (idx - 1 + totalItems) % totalItems;
      return itemsList[nextIdx];
    });
  }, [itemsList, hasNavigation, totalItems]);

  const handleNext = useCallback((e) => {
    if (e?.stopPropagation) e.stopPropagation();
    navigateItem(1);
  }, [navigateItem]);

  const handlePrev = useCallback((e) => {
    if (e?.stopPropagation) e.stopPropagation();
    navigateItem(-1);
  }, [navigateItem]);

  useEffect(() => {
    if (!isOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    
    if (modalRef.current) {
      modalRef.current.focus();
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [isOpen, onClose, handleNext, handlePrev]);

  // Touch and Mouse Drag Handlers
  const handleStart = (clientX, target) => {
    if (target.closest('button') || target.closest('.no-drag')) return;
    isDragging.current = true;
    startX.current = clientX;
    dragX.stop();
  };

  const handleMove = (clientX) => {
    if (!isDragging.current) return;
    const currentX = clientX;
    dragX.set(currentX - startX.current);
  };

  const handleEnd = (clientX, target, currentTarget) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    
    const distance = clientX - startX.current;
    const swipeThreshold = 50;

    if (distance < -swipeThreshold) {
      dragX.set(0);
      handleNext();
    } else if (distance > swipeThreshold) {
      dragX.set(0);
      handlePrev();
    } else {
      animate(dragX, 0, { type: "spring", stiffness: 300, damping: 30 });
      
      // Close on background click
      if (Math.abs(distance) < 5 && (target === currentTarget || target.classList.contains('lightbox-backdrop'))) {
        onClose();
      }
    }
  };

  const onTouchStart = (e) => handleStart(e.touches[0].clientX, e.target);
  const onTouchMove = (e) => handleMove(e.touches[0].clientX);
  const onTouchEnd = (e) => handleEnd(e.changedTouches[0].clientX, e.target, e.currentTarget);
  
  const onMouseDown = (e) => handleStart(e.clientX, e.target);
  const onMouseMove = (e) => handleMove(e.clientX);
  const onMouseUp = (e) => handleEnd(e.clientX, e.target, e.currentTarget);
  const onMouseLeave = (e) => {
    if (isDragging.current) handleEnd(e.clientX, e.target, e.currentTarget);
  };

  const handleMediaError = () => {
    console.error('[PortfolioLightbox] Media failed to load for item:', activeItem?.id);
    setMediaError(true);
  };

  const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { z: 1, x: 0, opacity: 1 },
    exit: (dir) => ({ z: 0, x: dir < 0 ? '100%' : '-100%', opacity: 0 })
  };

  return (
    <AnimatePresence>
      {isOpen && activeItem && (
        <motion.div
          ref={modalRef}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="lightbox-backdrop fixed inset-0 z-[100] flex flex-col items-center justify-center min-h-[100dvh] bg-black/95 backdrop-blur-md p-0 sm:p-4 pointer-events-auto touch-none select-none"
          role="dialog"
          aria-modal="true"
          aria-label="Media Lightbox"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseLeave}
        >
          <button 
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-[110] w-12 h-12 flex items-center justify-center bg-black/50 hover:bg-white/20 text-white rounded-full transition-all hover:scale-105 border border-white/10 shadow-lg backdrop-blur-md"
            aria-label="Close lightbox"
          >
            <X size={24} />
          </button>

          {hasNavigation && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 lg:left-8 top-1/2 -translate-y-1/2 z-[110] w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-black/50 hover:bg-black/80 text-white rounded-full transition-all hover:scale-110 border border-white/10 shadow-xl backdrop-blur-sm"
                aria-label="Previous item"
              >
                <ChevronLeft size={32} />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-2 sm:right-4 lg:right-8 top-1/2 -translate-y-1/2 z-[110] w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-black/50 hover:bg-black/80 text-white rounded-full transition-all hover:scale-110 border border-white/10 shadow-xl backdrop-blur-sm"
                aria-label="Next item"
              >
                <ChevronRight size={32} />
              </button>
            </>
          )}

          <div className="w-full h-full flex items-center justify-center overflow-hidden relative pointer-events-none lightbox-backdrop">
            <motion.div
              style={{ x: dragX }}
              className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing pointer-events-auto lightbox-backdrop"
            >
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activeItem.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: "easeInOut" }}
                  className="relative w-full h-full flex items-center justify-center lightbox-backdrop"
                >
                  {mediaError ? (
                    <div className="flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-card rounded-2xl border border-white/10 mx-4 pointer-events-auto">
                      <AlertTriangle className="w-12 h-12 sm:w-16 sm:h-16 text-destructive mb-4 mx-auto" />
                      <p className="text-white/80 mb-4 text-sm sm:text-base">Failed to load media content.</p>
                      <button onClick={() => setMediaError(false)} className="px-4 py-3 sm:py-2 bg-primary text-primary-foreground rounded-lg flex items-center justify-center gap-2 hover:bg-primary/90 mx-auto">
                        <RefreshCw size={16} /> Retry
                      </button>
                    </div>
                  ) : (activeItem.media_type === 'video' || activeItem.file_type === 'video' || activeItem.media_type === 'youtube') ? (
                    <div className="w-full max-w-6xl aspect-video relative flex items-center justify-center bg-black no-drag pointer-events-auto">
                      <ReactPlayer 
                        url={activeItem.media_type === 'youtube' ? activeItem.youtube_url : (activeItem.featured_image_url || activeItem.media_url || activeItem.file_url)} 
                        controls 
                        playing 
                        width="100%" 
                        height="100%" 
                        className="youtube-lightbox-player pointer-events-auto"
                        onError={handleMediaError}
                        playsinline
                      />
                    </div>
                  ) : (
                    <img 
                      src={activeItem.featured_image_url || activeItem.media_url || activeItem.file_url} 
                      alt={activeItem.youtube_title || activeItem.title || 'Portfolio Item'} 
                      className="max-w-full max-h-[90vh] object-contain pointer-events-none select-none"
                      onError={handleMediaError}
                      draggable="false"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {hasNavigation && currentIndex !== -1 && (
            <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[110] px-5 py-2 bg-black/60 backdrop-blur-md rounded-full text-white font-medium tracking-widest pointer-events-none border border-white/10 flex items-center gap-2 shadow-lg">
              <span className="text-sm">{currentIndex + 1} of {totalItems}</span>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
