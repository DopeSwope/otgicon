
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { servicesData } from '@/data/services';
import ServiceDetail from './ServiceDetail';

function ServicesGrid() {
  const [selectedServiceId, setSelectedServiceId] = useState(null);

  const selectedService = servicesData.find(s => s.id === selectedServiceId);

  return (
    <section 
      id="services" 
      className="w-full bg-black py-16 md:py-24 px-4 sm:px-6 md:px-8 min-h-screen flex flex-col justify-center scroll-mt-16 md:scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {!selectedServiceId ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="w-full"
            >
              <div className="text-center mb-10 md:mb-16">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">OUR SERVICES</h2>
                <div className="h-1 w-16 md:w-24 bg-deepRed mx-auto rounded-full"></div>
              </div>

              <div className="responsive-grid">
                {servicesData.map((service, index) => (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedServiceId(service.id)}
                    whileHover={{ scale: 1.02, y: -4 }}
                    className={`
                      group cursor-pointer rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent 
                      p-6 sm:p-8 transition-all duration-300 hover:border-deepRed/50 hover:shadow-2xl hover:shadow-deepRed/10
                      flex flex-col h-full touch-friendly relative overflow-hidden
                    `}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-full bg-white/5 w-fit group-hover:bg-deepRed group-hover:text-white text-deepRed transition-colors duration-300">
                      <service.icon size={28} className="sm:w-8 sm:h-8" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 sm:mb-3 group-hover:text-deepRed transition-colors">{service.title}</h3>
                    <p className="text-white/60 text-sm sm:text-base leading-relaxed mb-4 sm:mb-6 flex-grow line-clamp-3 md:line-clamp-none">{service.description}</p>
                    <div className="text-deepRed text-sm font-bold uppercase tracking-wider flex items-center gap-2 mt-auto">
                      View Details 
                      <span className="transform group-hover:translate-x-1 transition-transform inline-block">→</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <div key="detail" className="flex justify-center items-center w-full">
              <ServiceDetail 
                service={selectedService} 
                onBack={() => setSelectedServiceId(null)} 
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default ServicesGrid;
