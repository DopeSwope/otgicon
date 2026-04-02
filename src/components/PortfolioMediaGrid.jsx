
import React, { useState, useEffect } from 'react';
import { useMediaTags } from '@/hooks/useMediaTags';
import { supabase } from '@/lib/customSupabaseClient';
import { Image as ImageIcon, Video, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PortfolioMediaGrid({ selectedTag, onMediaClick }) {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMedia = async () => {
      setLoading(true);
      try {
        let query = supabase.from('media').select('*').order('created_at', { ascending: false });
        
        if (selectedTag !== 'All') {
          query = query.contains('tags', [selectedTag]);
        }

        const { data, error } = await query;
        if (error) throw error;

        const mediaWithUrls = data.map(item => ({
          ...item,
          publicUrl: supabase.storage.from('media').getPublicUrl(item.file_path).data.publicUrl
        }));

        setMedia(mediaWithUrls);
      } catch (err) {
        console.error("Error fetching portfolio media:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMedia();
  }, [selectedTag]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mt-8">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="aspect-[4/3] bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (media.length === 0) {
    return (
      <div className="py-24 text-center flex flex-col items-center justify-center text-muted-foreground mt-8 bg-card border border-border rounded-xl">
        <Search className="w-12 h-12 mb-4 opacity-30" />
        <p className="text-xl font-medium text-foreground">No media found</p>
        <p className="text-sm mt-2 max-w-md mx-auto">We couldn't find any media matching your selected filter. Try selecting a different category.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mt-8">
      <AnimatePresence mode="popLayout">
        {media.map((item, index) => (
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            key={item.id}
            className="group relative cursor-pointer overflow-hidden rounded-xl bg-card border border-border aspect-[4/3] hover:shadow-xl transition-all"
            onClick={() => onMediaClick(media, index)}
          >
            {item.file_type?.startsWith('video/') ? (
              <video src={item.publicUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <img src={item.publicUrl} alt={item.title || 'Portfolio item'} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
            )}
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
              <h3 className="text-white font-semibold text-lg truncate">{item.title || item.file_name}</h3>
              {item.tags && item.tags.length > 0 && (
                <div className="flex gap-2 mt-2 overflow-hidden">
                  {item.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="text-[10px] uppercase tracking-wider text-white/90 bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md p-1.5 rounded-full text-white/90 opacity-0 group-hover:opacity-100 transition-opacity">
              {item.file_type?.startsWith('video/') ? <Video className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
