
import React from 'react';
import { motion } from 'framer-motion';
import { Play, Check } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export default function MediaCard({ media, onSelect, isSelected, onClick }) {
  const isVideo = media.media_type === 'video';

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`relative group bg-card rounded-xl overflow-hidden border transition-all hover:shadow-lg cursor-pointer ${isSelected ? 'border-primary ring-1 ring-primary' : 'border-border'}`}
      onClick={() => onClick(media)}
    >
      <div className="absolute top-2 left-2 z-20" onClick={(e) => e.stopPropagation()}>
        <div className={`bg-background/80 backdrop-blur-sm rounded-sm transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          <Checkbox checked={isSelected} onCheckedChange={(checked) => onSelect(media.id, checked)} />
        </div>
      </div>

      <div className="aspect-square relative overflow-hidden bg-muted">
        {isVideo ? (
          <div className="w-full h-full flex items-center justify-center bg-black/10">
            <Play className="w-12 h-12 text-white/80 drop-shadow-md" />
            <video src={media.url} className="absolute inset-0 w-full h-full object-cover opacity-50" />
          </div>
        ) : (
          <img 
            src={media.thumbnail_url || media.url} 
            alt={media.alt_text || media.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        )}
        
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
          <p className="text-white text-xs font-medium truncate" title={media.filename}>{media.title || media.filename}</p>
        </div>
      </div>
    </motion.div>
  );
}
