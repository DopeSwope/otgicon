
import React from 'react';
import { motion } from 'framer-motion';

export default function OTGIconsLogo({ className = "", size = "md" }) {
  const sizes = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-4xl",
    xl: "text-6xl"
  };

  return (
    <motion.div 
      className={`flex items-center gap-2 ${className}`}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
    >
      <div className="relative flex items-center justify-center">
        <svg 
          width={size === 'sm' ? 24 : size === 'md' ? 32 : size === 'lg' ? 48 : 64} 
          height={size === 'sm' ? 24 : size === 'md' ? 32 : size === 'lg' ? 48 : 64} 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="4" className="text-primary"/>
          <path d="M50 20 L80 80 L20 80 Z" fill="currentColor" className="text-accent opacity-80"/>
          <circle cx="50" cy="55" r="15" fill="currentColor" className="text-background"/>
        </svg>
      </div>
      <span className={`font-playfair font-bold tracking-wider uppercase text-foreground ${sizes[size]}`}>
        OTG Icons
      </span>
    </motion.div>
  );
}
