import React from 'react';
import { motion } from 'framer-motion';
import BrandsCarousel from './BrandsCarousel';

const BrandsSection = () => {
  return (
    <section 
      id="brands" 
      className="w-full py-24 bg-black relative overflow-hidden border-t border-white/5 scroll-mt-20"
    >
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full relative z-10">
        <div className="max-w-7xl mx-auto px-4 mb-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
              Brands We Work With
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              We partner with visionary companies to build strong identities and deliver compelling digital experiences.
            </p>
          </motion.div>
        </div>

        <BrandsCarousel />
      </div>
    </section>
  );
};

export default BrandsSection;