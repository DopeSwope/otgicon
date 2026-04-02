
import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';

export default function ServiceNotFound() {
  const navigate = useNavigate();
  const services = Object.values(portfolioData);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-background text-foreground py-20 px-4"
    >
      <button 
        onClick={() => navigate('/')}
        className="fixed top-8 left-8 z-50 flex items-center gap-2 hover:opacity-70 transition-opacity"
      >
        <ArrowLeft size={24} />
        <span className="font-playfair text-lg">Back to Search</span>
      </button>

      <div className="max-w-6xl mx-auto pt-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-playfair mb-6">We do a lot — here's everything.</h1>
          <p className="text-lg text-foreground/70">Explore our curated collections across all disciplines.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, idx) => (
            <motion.div
              key={service.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group cursor-pointer relative rounded-2xl overflow-hidden aspect-[4/5]"
              onClick={() => navigate(`/portfolio/${service.name}`)}
            >
              <img 
                src={service.heroImage} 
                alt={service.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-0 p-8 flex flex-col justify-end text-white">
                <h3 className="text-3xl font-playfair mb-2">{service.name}</h3>
                <p className="text-sm text-white/80 line-clamp-2 mb-6">{service.description}</p>
                <div className="inline-flex items-center gap-2 text-sm font-medium tracking-wider uppercase border-b border-white pb-1 w-max opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
                  Explore
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
