import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

const ProjectCard = ({
  project,
  onClick
}) => {
  return (
    <motion.div 
      layout 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, scale: 0.9 }} 
      whileHover={{ scale: 1.02, y: -5 }} 
      transition={{ duration: 0.3 }} 
      className="group relative bg-[#0F0F0F] rounded-xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-[#C41E3A]/20 cursor-pointer border border-white/5 flex flex-col h-full" 
      onClick={() => onClick(project)}
    >
      <div className="relative aspect-[4/3] overflow-hidden w-full h-full">
        <motion.img 
          src={project.image} 
          alt={project.title} 
          className="w-full h-full object-cover transition-all duration-700" 
          whileHover={{ scale: 1.1, filter: "brightness(1.1)" }} 
        />
        
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Play Icon for Videos */}
        {project.type === 'video' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform duration-300 group-hover:bg-[#C41E3A] group-hover:border-transparent">
              <Play className="w-5 h-5 text-white fill-white ml-1" />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ProjectCard;