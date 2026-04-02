
import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useNetworkStatus } from '@/lib/networkStatus';
import PortfolioCard from './PortfolioCard';
import PortfolioLightbox from './PortfolioLightbox';
import { AlertCircle, RefreshCw, WifiOff, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PortfolioGrid({ onError }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // State to manage which item is opened in the lightbox
  const [selectedItem, setSelectedItem] = useState(null);
  
  const [displayedCount, setDisplayedCount] = useState(12);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  const { isOnline } = useNetworkStatus();

  useEffect(() => {
    if (isOnline) {
      fetchItems();
    } else {
      handleError(new Error('You appear to be offline. Please check your internet connection.'));
    }
  }, [isOnline]);

  useEffect(() => {
    setDisplayedCount(12);
  }, [searchQuery]);

  const handleError = (err) => {
    console.error('[PortfolioGrid] Error:', err);
    setError(err?.message || 'Failed to load portfolio items.');
    if (onError) onError(err);
  };

  const fetchWithRetry = async (maxRetries = 3) => {
    let delay = 1000;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const { data, error } = await supabase
          .from('portfolio_projects')
          .select('id, title, description, featured_image_url, category, is_published, created_at, display_order, media_type, tags, youtube_url, video_id, youtube_title, youtube_description, youtube_thumbnail_url, media_order')
          .eq('is_published', true)
          .order('media_order', { ascending: true })
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
      } catch (err) {
        if (attempt === maxRetries) throw err;
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; 
      }
    }
  };

  const fetchItems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWithRetry(3);
      setItems(data || []);
      console.log('[PortfolioGrid] Fetched items successfully:', data?.length);
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const query = searchQuery.toLowerCase();
    return items.filter(item => {
      const matchTitle = item.title?.toLowerCase().includes(query);
      const matchYtTitle = item.youtube_title?.toLowerCase().includes(query);
      const matchDesc = item.description?.toLowerCase().includes(query);
      const matchYtDesc = item.youtube_description?.toLowerCase().includes(query);
      const matchTags = item.tags && Array.isArray(item.tags) && item.tags.some(tag => tag.toLowerCase().includes(query));
      return matchTitle || matchYtTitle || matchDesc || matchYtDesc || matchTags;
    });
  }, [items, searchQuery]);

  const visibleItems = useMemo(() => {
    return filteredItems.slice(0, displayedCount);
  }, [filteredItems, displayedCount]);

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setDisplayedCount(prev => prev + 12);
      setIsLoadingMore(false);
    }, 400);
  };

  // Simplifed click handler strictly for capturing clicks from the card
  const handlePhotoClick = (item) => {
    console.log('[PortfolioGrid] Selected item to open in lightbox:', item);
    setSelectedItem(item);
  };

  const handleCloseLightbox = () => {
    console.log('[PortfolioGrid] Closing lightbox');
    setSelectedItem(null);
  };

  if (!isOnline) {
    return (
      <div className="w-full text-center py-16 bg-muted/20 border border-border max-w-2xl mx-auto rounded-xl px-4">
        <WifiOff className="mx-auto text-muted-foreground mb-4" size={48} />
        <h3 className="text-xl font-bold text-foreground mb-2">You are offline</h3>
        <p className="text-muted-foreground mb-6">Please check your internet connection and try again.</p>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 relative">
      {!isLoading && !error && items.length > 0 && (
        <div className="w-full max-w-md mx-auto mb-8 md:mb-12 relative z-10">
          <div className="relative flex items-center w-full min-h-[48px] rounded-full border border-border bg-card shadow-sm focus-within:ring-2 focus-within:ring-primary/20 transition-all overflow-hidden">
            <div className="pl-4 pr-2 text-muted-foreground">
              <Search size={20} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search portfolio, tags..."
              className="flex-1 w-full h-full min-h-[48px] bg-transparent border-none outline-none text-base text-foreground placeholder:text-muted-foreground touch-friendly"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-4 text-muted-foreground hover:text-foreground transition-colors touch-friendly flex items-center justify-center"
                aria-label="Clear search"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="responsive-grid w-full">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="aspect-[4/3] sm:aspect-square md:aspect-[4/3] w-full bg-muted/30 rounded-xl animate-pulse flex items-center justify-center">
              <RefreshCw className="text-muted-foreground/50 animate-spin" size={32} />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12 md:py-16 px-4 bg-destructive/10 border border-destructive/30 rounded-xl max-w-2xl mx-auto">
          <AlertCircle className="mx-auto text-destructive mb-4" size={40} md:size={48} />
          <h3 className="text-lg md:text-xl font-bold text-foreground mb-2">Unable to load portfolio</h3>
          <p className="text-sm md:text-base text-muted-foreground mb-6">{error}</p>
          <button 
            onClick={fetchItems} 
            className="px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center gap-2 touch-friendly"
          >
            <RefreshCw size={18} />
            Retry
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 md:py-20 px-4 bg-muted/10 border border-border rounded-xl">
          <Search className="mx-auto text-muted-foreground/50 mb-4" size={40} md:size={48} />
          <p className="text-foreground font-medium text-lg mb-2">No results found</p>
          <p className="text-sm md:text-base text-muted-foreground mb-6">We couldn't find anything matching "{searchQuery}".</p>
          <button 
            onClick={() => setSearchQuery('')}
            className="px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors touch-friendly"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <>
          <motion.div 
            layout
            className="responsive-grid w-full relative z-0"
          >
            <AnimatePresence mode="popLayout">
              {visibleItems.map(item => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  layout
                >
                  <PortfolioCard 
                    item={item} 
                    onClick={handlePhotoClick} 
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          
          {filteredItems.length > displayedCount && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center mt-10 md:mt-12 w-full"
            >
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="px-8 py-4 md:py-3 bg-secondary text-secondary-foreground font-medium rounded-full hover:bg-secondary/80 transition-all active:scale-95 flex items-center gap-2 shadow-sm disabled:opacity-70 touch-friendly"
              >
                {isLoadingMore ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Loading...
                  </>
                ) : (
                  'View More'
                )}
              </button>
            </motion.div>
          )}
        </>
      )}

      {/* Lightbox rendered outside the grid flow to prevent z-index clipping */}
      <PortfolioLightbox 
        item={selectedItem} 
        items={filteredItems}
        isOpen={!!selectedItem} 
        onClose={handleCloseLightbox} 
      />
    </div>
  );
}
