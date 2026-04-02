import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Maximize2, Play } from 'lucide-react';

export default function MediaGallery({ media = [] }) {
  const [selectedMedia, setSelectedMedia] = useState(null);

  if (!media.length) return null;

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {media.map((item, idx) => (
          <div 
            key={item.id || idx}
            onClick={() => setSelectedMedia(item)}
            className="relative aspect-video rounded-lg overflow-hidden cursor-pointer group bg-card"
          >
            <img 
              src={item.thumbnail_url || item.file_url} 
              alt={item.title || "Project media"} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              {item.media_type === 'video' ? <Play className="text-white" size={32} /> : <Maximize2 className="text-white" size={32} />}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedMedia && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm">
            <button 
              onClick={() => setSelectedMedia(null)}
              className="absolute top-6 right-6 text-white/50 hover:text-white"
            >
              <X size={32} />
            </button>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-6xl aspect-video bg-black rounded-lg overflow-hidden flex items-center justify-center"
            >
              {selectedMedia.media_type === 'video' ? (
                <video src={selectedMedia.file_url} controls autoPlay className="w-full h-full object-contain" />
              ) : (
                <img src={selectedMedia.file_url} alt="Full screen media" className="max-w-full max-h-full object-contain" />
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}