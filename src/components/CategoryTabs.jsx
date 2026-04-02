import React from 'react';
import { motion } from 'framer-motion';

const categories = [
  // Removed 'All' category and reordered to prioritize Videos
  { id: 'video', label: 'Videos' },
  { id: 'photo', label: 'Photos' },
];

const CategoryTabs = ({ activeFilter, onFilterChange }) => {
  return (
    <div className="flex justify-center mb-12">
      <div className="inline-flex flex-wrap justify-center gap-4 bg-black/40 backdrop-blur-sm p-2 rounded-full border border-white/10">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onFilterChange(category.id)}
            className={`relative px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wider transition-colors duration-300 z-10 ${
              activeFilter === category.id 
                ? 'text-white' 
                : 'text-white/50 hover:text-white'
            }`}
          >
            {activeFilter === category.id && (
              <motion.div
                layoutId="activeFilter"
                className="absolute inset-0 bg-gradient-to-r from-[#C41E3A] to-black rounded-full z-[-1]"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            {category.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryTabs;