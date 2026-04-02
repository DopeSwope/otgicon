import React from 'react';

const HummingbirdLogo = ({ className }) => {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <img 
        src="https://horizons-cdn.hostinger.com/652efd63-0252-47aa-b6cd-c988e65d80e2/80699c611e963cf1c52d6bdf7c56ac79.png" 
        alt="The Hummingbird - umm, mmm, mmm..."
        className="w-full h-full object-contain"
      />
    </div>
  );
};

export default HummingbirdLogo;