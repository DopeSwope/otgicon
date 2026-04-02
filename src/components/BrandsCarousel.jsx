import React from 'react';
import { motion } from 'framer-motion';
import HummingbirdLogo from './HummingbirdLogo';

const brands = [
  {
    name: 'MyGuardian',
    type: 'image',
    logo: 'https://horizons-cdn.hostinger.com/652efd63-0252-47aa-b6cd-c988e65d80e2/5c6699e289d806f7d678100072e6a353.png',
  },
  {
    name: 'SJ Builders',
    type: 'image',
    logo: 'https://horizons-cdn.hostinger.com/652efd63-0252-47aa-b6cd-c988e65d80e2/381d82d81e3145ee794de5f6fea52724.png',
  },
  {
    name: 'Essences Gold Country',
    type: 'image',
    logo: 'https://horizons-cdn.hostinger.com/652efd63-0252-47aa-b6cd-c988e65d80e2/baf8d56e41404bc72b33b45711b1b197.webp',
  },
  {
    name: 'The Hummingbird',
    type: 'component',
    component: HummingbirdLogo,
  }
];

// Duplicate the logos multiple times to create a long enough strip for smooth scrolling
// Since we have 4 logos now, we repeat them enough times to fill the screen comfortably
const carouselItems = [...brands, ...brands, ...brands];

const BrandsCarousel = () => {
  return (
    <div className="w-full overflow-hidden bg-black/50 py-10 relative">
      {/* Gradient masks for smooth fade edges */}
      <div className="absolute inset-y-0 left-0 w-24 md:w-48 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 md:w-48 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />

      <motion.div
        className="flex gap-16 md:gap-32 items-center min-w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 40, // Slightly slower duration since we have more content
        }}
      >
        {/* Render the set of items twice to ensure a seamless loop */}
        {[...carouselItems, ...carouselItems].map((brand, index) => (
          <div
            key={index}
            className="relative group flex items-center justify-center h-24 w-48 md:w-64 opacity-50 grayscale transition-all duration-300 hover:grayscale-0 hover:opacity-100 hover:scale-110 cursor-pointer"
          >
            {brand.type === 'component' ? (
              <brand.component className="h-full w-full" />
            ) : (
              <img
                src={brand.logo}
                alt={brand.name}
                className="max-h-full max-w-full object-contain drop-shadow-2xl"
              />
            )}
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default BrandsCarousel;