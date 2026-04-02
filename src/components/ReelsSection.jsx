
import React, { useState, useEffect } from 'react';
import { useReels } from '@/hooks/useReels';
import { motion } from 'framer-motion';
import { PlayCircle } from 'lucide-react';
import EnlargedMediaModal from './EnlargedMediaModal';

export default function ReelsSection() {
  const { fetchReels } = useReels();
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const data = await fetchReels({ activeOnly: true });
      // Only show reels that actually have media
      setReels(data.filter(r => r.media_items && r.media_items.length > 0));
      setLoading(false);
    };
    loadData();
  }, [fetchReels]);

  if (loading) {
    return <div className="py-24 animate-pulse bg-muted/20" />;
  }

  if (reels.length === 0) return null;

  return (
    <section className="py-20 px-4 md:px-8 bg-background border-t border-border/50">
      <div className="max-w-7xl mx-auto space-y-16">
        {reels.map((reel, index) => (
          <div key={reel.id} className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4"
            >
              <div>
                <h2 className="text-3xl md:text-4xl font-playfair font-bold text-foreground">
                  {reel.name}
                </h2>
                {reel.description && (
                  <p className="text-muted-foreground mt-2 max-w-2xl">
                    {reel.description}
                  </p>
                )}
              </div>
            </motion.div>

            <div className="relative">
              {/* Horizontal Scroll Container */}
              <div className="flex overflow-x-auto gap-4 pb-6 scrollbar-hide snap-x md:snap-none w-full">
                {reel.media_items.map((item, itemIdx) => (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: itemIdx * 0.05 }}
                    key={item.id}
                    className="shrink-0 w-64 h-80 md:w-80 md:h-[400px] snap-center relative rounded-2xl overflow-hidden cursor-pointer group shadow-md"
                    onClick={() => setSelectedMedia(item)}
                  >
                    {item.file_type?.startsWith('video/') ? (
                      <video 
                        src={item.publicUrl} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                        muted 
                        loop 
                        playsInline 
                      />
                    ) : (
                      <img 
                        src={item.publicUrl} 
                        alt={item.title || "Reel item"} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                        loading="lazy" 
                      />
                    )}
                    
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                       {item.file_type?.startsWith('video/') ? (
                         <PlayCircle className="w-12 h-12 text-white/90 drop-shadow-lg" />
                       ) : (
                         <div className="px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white text-sm font-medium">
                           View Image
                         </div>
                       )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <EnlargedMediaModal 
        isOpen={!!selectedMedia} 
        onClose={() => setSelectedMedia(null)} 
        media={selectedMedia} 
      />
    </section>
  );
}
