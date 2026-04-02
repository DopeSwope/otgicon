
import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MediaLightbox({ mediaList, currentIndex, onClose, onNavigate }) {
  const currentMedia = mediaList[currentIndex];

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft') onNavigate('prev');
    if (e.key === 'ArrowRight') onNavigate('next');
  }, [onClose, onNavigate]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [handleKeyDown]);

  if (!currentMedia) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center"
      >
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-4 right-4 text-white/70 hover:text-white hover:bg-white/10 z-50"
          onClick={onClose}
        >
          <X className="w-6 h-6" />
        </Button>

        {mediaList.length > 1 && (
          <>
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white hover:bg-white/10 z-50 h-12 w-12 rounded-full"
              onClick={(e) => { e.stopPropagation(); onNavigate('prev'); }}
            >
              <ChevronLeft className="w-8 h-8" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white hover:bg-white/10 z-50 h-12 w-12 rounded-full"
              onClick={(e) => { e.stopPropagation(); onNavigate('next'); }}
            >
              <ChevronRight className="w-8 h-8" />
            </Button>
          </>
        )}

        <div className="relative w-full h-full flex flex-col items-center justify-center p-4 md:p-12" onClick={onClose}>
          <motion.div 
            key={currentMedia.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative max-h-full max-w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {currentMedia.file_type?.startsWith('video/') ? (
              <video 
                src={currentMedia.publicUrl} 
                controls 
                autoPlay 
                className="max-h-[75vh] max-w-full rounded-lg shadow-2xl" 
              />
            ) : (
              <img 
                src={currentMedia.publicUrl} 
                alt={currentMedia.title || currentMedia.file_name} 
                className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl"
              />
            )}

            <div className="mt-6 text-center text-white w-full max-w-2xl bg-black/50 p-4 rounded-xl backdrop-blur-md">
              <h2 className="text-xl font-semibold font-playfair">{currentMedia.title || currentMedia.file_name}</h2>
              {currentMedia.description && (
                <p className="text-white/70 mt-2 text-sm">{currentMedia.description}</p>
              )}
              {currentMedia.tags && currentMedia.tags.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {currentMedia.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 text-xs bg-white/20 px-2 py-1 rounded-full text-white/90">
                      <Tag className="w-3 h-3" />
                      <span className="capitalize">{tag}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
