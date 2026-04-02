import React from 'react';
import { motion } from 'framer-motion';

export default function CaseStudyHero({ title, clientName, category, heroImage }) {
  return (
    <section className="relative pt-32 pb-24 lg:pt-48 lg:pb-32 overflow-hidden border-b border-border">
      <div className="absolute inset-0 z-0">
        <img 
          src={heroImage || "https://images.unsplash.com/photo-1686421868847-e235f8709d8a?auto=format&fit=crop&q=80&w=1920"} 
          alt="Hero Background" 
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-block px-4 py-1.5 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-6 border border-primary/30"
        >
          {category || "Case Study"}
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight mb-6"
        >
          {title}
        </motion.h1>
        
        {clientName && (
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-white/60"
          >
            A project by <span className="text-white font-medium">{clientName}</span>
          </motion.p>
        )}
      </div>
    </section>
  );
}