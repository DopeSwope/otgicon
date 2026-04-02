
import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

export default function PortfolioCard({ item, onClick }) {
  const isVideo = item.media_type === 'video' || item.file_type === 'video';
  const isYouTube = item.media_type === 'youtube';
  const mediaUrl = isYouTube ? (item.youtube_thumbnail_url || item.featured_image_url) : (item.featured_image_url || item.media_url || item.file_url);
  const title = item.youtube_title || item.title;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="relative w-full aspect-[4/3] overflow-hidden cursor-pointer group portfolio-card-hover rounded-xl border border-white/5 bg-muted/20"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          console.log('[PortfolioCard] Keyboard activated:', item);
          onClick(item);
        }
      }}
      aria-label={`View ${title || 'portfolio item'}`}
    >
      {/* 
        CRITICAL FIX: Absolute overlay with high z-index that spans the entire card.
        This ensures that embedded videos or iframes underneath DO NOT steal the click event.
        It intercepts the click cleanly and triggers the parent's onClick handler.
      */}
      <div 
        className="absolute inset-0 z-50 cursor-pointer"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log('[PortfolioCard] Card clicked:', item);
          if (onClick) onClick(item);
        }}
      />

      {isYouTube ? (
        <div className="youtube-thumbnail-wrapper bg-black flex items-center justify-center w-full h-full pointer-events-none">
          <img 
            src={mediaUrl} 
            alt={title || 'YouTube Video'} 
            className="youtube-thumbnail opacity-90 group-hover:opacity-100 object-cover w-full h-full"
            loading="lazy"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/0 transition-colors duration-300">
            <div className="w-14 h-14 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110 shadow-xl border border-white/10">
              <Play fill="currentColor" size={24} className="ml-1" />
            </div>
          </div>
        </div>
      ) : isVideo ? (
        <>
          <video 
            src={mediaUrl} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none"
            muted
            loop
            playsInline
            onMouseOver={(e) => e.target.play()}
            onMouseOut={(e) => {
              e.target.pause();
              e.target.currentTime = 0;
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/0 transition-colors duration-300 pointer-events-none">
            <div className="w-14 h-14 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110 shadow-xl border border-white/10">
              <Play fill="currentColor" size={24} className="ml-1" />
            </div>
          </div>
        </>
      ) : (
        <img 
          src={mediaUrl} 
          alt={title || 'Portfolio item'} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none"
          loading="lazy"
        />
      )}
    </motion.div>
  );
}
