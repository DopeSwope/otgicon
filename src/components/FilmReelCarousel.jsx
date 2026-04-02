
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';

const ReelRow = ({ items, animationClass }) => {
  if (!items || items.length === 0) {
    return (
      <div className="flex-1 w-full overflow-hidden flex items-center justify-center relative py-1 text-white/50 font-playfair text-xl">
        Loading visuals...
      </div>
    );
  }

  // Duplicate items to ensure smooth loop
  const loopItems = [...items, ...items];

  return (
    <div className="flex-1 w-full overflow-hidden flex items-center relative py-1">
      <div className={`flex w-max h-full gap-[10px] ${animationClass} hover-pause`}>
        {loopItems.map((photo, idx) => (
          <div key={`${photo.id}-${idx}`} className="h-full aspect-[3/2] flex-shrink-0 relative">
            <img 
              src={`${photo.url}?auto=format&fit=crop&w=800&q=80`} 
              alt={photo.alt_text || `Portfolio reel image`}
              className="w-full h-full object-cover photo-warm-filter rounded-sm transition-opacity duration-700"
              loading="lazy"
              data-is-stock={photo.isStock}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default function FilmReelCarousel() {
  const [photos, setPhotos] = useState({ Top: [], Middle: [], Bottom: [] });
  const [loading, setLoading] = useState(true);

  const fetchPhotos = async () => {
    try {
      const [userPhotosRes, stockPhotosRes] = await Promise.all([
        supabase.from('film_reel_photos').select('*').order('display_order'),
        supabase.from('stock_photos').select('*').order('display_order')
      ]);
        
      if (userPhotosRes.error) throw userPhotosRes.error;
      if (stockPhotosRes.error) throw stockPhotosRes.error;
      
      const userPhotos = userPhotosRes.data || [];
      const stockPhotos = stockPhotosRes.data || [];
      
      const processReel = (reelName) => {
        const userItems = userPhotos
          .filter(p => p.reel_assignment === reelName)
          .map(p => ({ ...p, url: p.file_url, isStock: false }));
          
        const stockItems = stockPhotos
          .filter(p => p.reel_assignment === reelName)
          .map(p => ({ ...p, url: p.photo_url, isStock: true }));

        // Minimum 7 items for a good loop
        const MIN_ITEMS = 7;
        
        if (userItems.length >= MIN_ITEMS) {
          return userItems;
        } else {
          // Fill gaps with stock photos
          const needed = MIN_ITEMS - userItems.length;
          return [...userItems, ...stockItems.slice(0, needed)];
        }
      };

      setPhotos({
        Top: processReel('Top'),
        Middle: processReel('Middle'),
        Bottom: processReel('Bottom')
      });
    } catch (err) {
      console.error("Failed to fetch reel photos:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
    const interval = setInterval(fetchPhotos, 30000); // Auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 w-full h-full flex flex-col items-center justify-center z-0 bg-black">
        <Loader2 className="w-8 h-8 animate-spin text-white/50" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-full h-full flex flex-col z-0 overflow-hidden bg-black pointer-events-none">
      <ReelRow items={photos.Top} animationClass="animate-scroll-left-1" />
      <ReelRow items={photos.Middle} animationClass="animate-scroll-right" />
      <ReelRow items={photos.Bottom} animationClass="animate-scroll-left-2" />
    </div>
  );
}
