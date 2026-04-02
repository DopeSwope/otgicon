import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import BookingForm from './BookingForm';

export default function PortfolioView() {
  const { category, slug } = useParams();
  const searchSlug = slug || category;
  const navigate = useNavigate();
  
  const [portfolio, setPortfolio] = useState(null);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPortfolioData() {
      if (!searchSlug) {
        setError("No portfolio slug provided.");
        setLoading(false);
        return;
      }

      console.log(`[PortfolioView] Fetching portfolio for slug: ${searchSlug}`);
      setLoading(true);
      setError(null);

      try {
        // 1. Fetch portfolio as an array to prevent .single() coercion errors
        const { data: portData, error: portError } = await supabase
          .from('portfolios')
          .select('*')
          .eq('slug', searchSlug.toLowerCase());

        console.log(`[PortfolioView] Query results for slug ${searchSlug}:`, portData);

        if (portError) throw portError;

        if (!portData || portData.length === 0) {
          setError(`Portfolio "${searchSlug}" not found.`);
          setLoading(false);
          return;
        }

        // Take the first result if duplicates exist
        const selectedPortfolio = portData[0];
        setPortfolio(selectedPortfolio);

        // 2. Fetch associated media
        console.log(`[PortfolioView] Fetching media for portfolio ID: ${selectedPortfolio.id}`);
        const { data: mediaData, error: mediaError } = await supabase
          .from('portfolio_media')
          .select('*')
          .eq('portfolio_id', selectedPortfolio.id)
          .order('display_order', { ascending: true });

        if (mediaError) throw mediaError;

        console.log(`[PortfolioView] Media found:`, mediaData?.length || 0);
        setMedia(mediaData || []);

      } catch (err) {
        console.error('[PortfolioView] Error fetching portfolio:', err);
        setError("An error occurred while loading the portfolio.");
      } finally {
        setLoading(false);
      }
    }

    fetchPortfolioData();
  }, [searchSlug]);

  const handleBack = (e) => {
    e.preventDefault();
    navigate('/');
    setTimeout(() => {
      const searchInput = document.getElementById('main-search-input');
      if (searchInput) {
        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        searchInput.focus();
        
        // Clear React controlled input
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        if (nativeInputValueSetter) {
          nativeInputValueSetter.call(searchInput, '');
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    }, 300);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.8, staggerChildren: 0.2 } },
    exit: { opacity: 0, transition: { duration: 0.5 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="animate-pulse flex flex-col items-center">
          <ImageIcon className="w-12 h-12 mb-4 opacity-20" />
          <p>Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4">
        <h1 className="text-3xl font-bold mb-4">Oops!</h1>
        <p className="text-muted-foreground mb-8 text-center max-w-md">{error || "Portfolio not found."}</p>
        <button onClick={handleBack} className="px-6 py-2 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity">
          Return Home
        </button>
      </div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="min-h-screen bg-background text-foreground"
    >
      <button 
        onClick={handleBack}
        className="fixed top-8 left-8 z-50 flex items-center gap-2 text-white mix-blend-difference hover:opacity-70 transition-opacity bg-black/20 p-2 rounded-full backdrop-blur-sm md:bg-transparent md:backdrop-blur-none cursor-pointer"
      >
        <ArrowLeft size={24} />
        <span className="font-playfair text-lg hidden md:inline">Back</span>
      </button>

      {/* Hero Section */}
      <section className="relative h-[60vh] md:h-[80vh] w-full overflow-hidden bg-muted">
        {portfolio.thumbnail_url ? (
          <img 
            src={portfolio.thumbnail_url} 
            alt={portfolio.name}
            className="w-full h-full object-cover scale-105 animate-[slow-pan_20s_ease-in-out_infinite_alternate]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-secondary">
            <ImageIcon className="w-24 h-24 text-secondary-foreground/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-5xl md:text-8xl font-playfair text-white mb-6"
          >
            {portfolio.name}
          </motion.h1>
          {portfolio.description && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-lg md:text-2xl text-white/90 max-w-2xl font-light"
            >
              {portfolio.description}
            </motion.p>
          )}
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="py-24 px-4 md:px-8 max-w-7xl mx-auto min-h-[400px]">
        {media.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">
            No media found for this portfolio yet.
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {media.map((item) => (
              <motion.div 
                key={item.id}
                variants={itemVariants}
                className="relative group overflow-hidden rounded-xl break-inside-avoid bg-muted"
              >
                {item.media_type === 'video' ? (
                  <video 
                    src={item.media_url} 
                    className="w-full h-auto object-cover"
                    controls
                    preload="metadata"
                  />
                ) : (
                  <img 
                    src={item.media_url} 
                    alt={item.title || "Portfolio media"}
                    loading="lazy"
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                {(item.title || item.description) && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-6 pt-12 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    {item.title && <h3 className="text-white font-bold text-xl mb-1">{item.title}</h3>}
                    {item.description && <p className="text-white/80 text-sm">{item.description}</p>}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Booking Form */}
      <section id="book" className="bg-secondary text-secondary-foreground py-24">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-playfair mb-4">Interested in {portfolio.name}?</h2>
            <p className="text-secondary-foreground/80">Let's discuss your next project.</p>
          </div>
          <div className="bg-card text-card-foreground rounded-2xl shadow-xl p-8 border border-border">
            <BookingForm category={portfolio.name} />
          </div>
        </div>
      </section>
    </motion.div>
  );
}