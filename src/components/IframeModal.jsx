import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const IframeModal = ({ isOpen, onClose }) => {
  // Global Event Listener for closing on navigation or other modal opens
  useEffect(() => {
    if (isOpen) {
      // 1. Lock Body Scroll
      document.body.style.overflow = 'hidden';

      // 2. Announce this modal is open
      const openEvent = new CustomEvent('modal-opened', { detail: { source: 'iframe' } });
      window.dispatchEvent(openEvent);

      // 3. Define handler for external events
      const handleExternalClose = (e) => {
        // If navigation occurs, always close
        if (e.type === 'navigation-occurred') {
          onClose();
          return;
        }

        // If another modal opens (and it's not this one), close
        if (e.type === 'modal-opened' && e.detail?.source !== 'iframe') {
          onClose();
        }
      };

      // 4. Add Listeners
      window.addEventListener('navigation-occurred', handleExternalClose);
      window.addEventListener('modal-opened', handleExternalClose);

      // Cleanup
      return () => {
        document.body.style.overflow = 'unset';
        window.removeEventListener('navigation-occurred', handleExternalClose);
        window.removeEventListener('modal-opened', handleExternalClose);
      };
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
        >
          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl h-[85vh] bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-black/50 flex flex-col"
          >
            {/* Decorative Element */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C41E3A]/10 rounded-full blur-[80px] pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/50 text-white/70 hover:bg-white hover:text-black transition-all duration-300 backdrop-blur-sm border border-white/10"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            {/* Iframe Content Container */}
            <div className="w-full h-full bg-[#0a0a0a] relative z-10">
              <iframe
                src="https://api.leadconnectorhq.com/widget/otl/SwZIWxMit?slug=jack-riggs-personal-calendar-l_ikwv5m5"
                style={{ width: '100%', height: '100%', border: 'none' }}
                title="Booking Calendar"
                id="booking-iframe"
                scrolling="yes"
                className="bg-white/95"
              ></iframe>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IframeModal;