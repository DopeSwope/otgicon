import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';

const CustomBookingModal = ({ isOpen, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setIsLoading(true); // Reset loading state when modal opens
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        >
          {/* Header/Close Button */}
          <div className="absolute top-4 right-4 z-50">
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-black/10 hover:bg-black/20 text-black transition-colors"
              aria-label="Close booking modal"
            >
              <X size={24} />
            </button>
          </div>

          {/* Loading Indicator */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white z-0">
              <Loader2 className="w-10 h-10 text-primary animate-spin text-gray-400" />
            </div>
          )}
          
          {/* Iframe Container */}
          <div className="w-full h-full overflow-hidden relative z-10">
             <iframe
                src="https://api.leadconnectorhq.com/widget/otl/lCr67RskI?slug=jack-riggs-personal-calendar-l_ikwv5m5"
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                }}
                id="booking-iframe"
                title="Booking Calendar"
                onLoad={() => setIsLoading(false)}
             />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CustomBookingModal;