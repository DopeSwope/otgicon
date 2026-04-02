import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import IframeModal from '@/components/IframeModal';

function ServiceDetail({ service, onBack }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleBookNow = () => {
    setIsModalOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-5xl mx-auto bg-black border border-white/10 rounded-xl overflow-hidden shadow-2xl relative"
    >
      <div className="p-8 md:p-12">
        {/* Header */}
        <button 
          onClick={onBack}
          className="flex items-center text-white/60 hover:text-white transition-colors mb-8 group"
        >
          <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to All Services
        </button>

        <div className="flex flex-col md:flex-row gap-8 md:items-start justify-between mb-10">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <service.icon size={48} className="text-deepRed" />
              <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">{service.title}</h2>
            </div>
            <p className="text-xl text-white/80 max-w-2xl">{service.description}</p>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBookNow}
            className="bg-deepRed text-white border-2 border-white px-8 py-4 rounded-lg font-bold text-lg shadow-lg hover:shadow-2xl transition-all duration-300 whitespace-nowrap"
          >
            BOOK NOW
          </motion.button>
        </div>

        <div className="h-1 w-24 bg-deepRed mb-10"></div>

        {/* Service List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {service.items.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <CheckCircle2 size={24} className="text-deepRed mr-4 flex-shrink-0" />
              <span className="text-lg text-white font-medium">{item}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <IframeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </motion.div>
  );
}

export default ServiceDetail;