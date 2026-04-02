import React from 'react';
import { motion } from 'framer-motion';

const ShowreelSection = () => {
  return (
    <section className="w-full bg-black py-24 px-4 relative overflow-hidden border-t border-white/5">
      {/* Background ambient glow matching Portfolio Section */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#C41E3A]/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto w-full relative z-10 flex flex-col items-center">
        {/* Header */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">Showreel</h2>
          <div className="w-24 h-1 bg-[#C41E3A] mx-auto rounded-full mb-8"></div>
        </motion.div>

        {/* Video Container */}
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-5xl relative aspect-video rounded-xl overflow-hidden shadow-2xl shadow-[#C41E3A]/10 border border-white/10 group"
        >
          {/* Decorative Border Glow on Hover */}
          <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#C41E3A]/30 transition-colors duration-500 rounded-xl pointer-events-none z-20"></div>

          <iframe 
            className="absolute top-0 left-0 w-full h-full z-10"
            src="https://www.youtube.com/embed/Xzj_wVQZTOg" 
            title="Showreel" 
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            allowFullScreen
          ></iframe>
        </motion.div>

        {/* Description */}
        <motion.p 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-white/60 text-lg md:text-xl text-center mt-10 max-w-2xl mx-auto leading-relaxed font-light"
        >
            This is my latest filmmaking/demo reel showcasing my recent work and creative vision.
        </motion.p>
      </div>
    </section>
  );
};

export default ShowreelSection;