
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function EnlargedMediaModal({ isOpen, onClose, media }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!media) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-4 right-4 text-white hover:bg-white/20 z-[110]"
            onClick={onClose}
          >
            <X className="w-6 h-6" />
          </Button>

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center justify-center outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            {media.file_type?.startsWith('video/') ? (
              <video 
                src={media.publicUrl} 
                controls 
                autoPlay 
                className="max-h-[80vh] w-auto rounded-lg shadow-2xl" 
              />
            ) : (
              <img 
                src={media.publicUrl} 
                alt={media.title || media.file_name} 
                className="max-h-[80vh] w-auto object-contain rounded-lg shadow-2xl"
              />
            )}
            
            <div className="mt-4 text-center text-white bg-black/50 p-4 rounded-xl backdrop-blur-md max-w-2xl w-full">
              <h3 className="text-xl font-semibold font-playfair">{media.title || media.file_name}</h3>
              {media.description && <p className="text-white/70 mt-1 text-sm">{media.description}</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
