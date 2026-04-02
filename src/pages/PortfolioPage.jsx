
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import MediaLightbox from '@/components/MediaLightbox';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronRight, Image as ImageIcon } from 'lucide-react';

export default function PortfolioPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  
  const [portfolio, setPortfolio] = useState(null);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightboxData, setLightboxData] = useState({ isOpen: false, index: 0 });

  useEffect(() => {
    const fetchPortfolioData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log(`[PortfolioPage] Fetching portfolio data for slug: ${slug || 'default'}`);
        
        if (!slug) {
          // If no slug, fetch first published portfolio and redirect
          console.log(`[PortfolioPage] No slug provided. Fetching default portfolio...`);
          const { data: defaultPortfolios, error: defaultError } = await supabase
            .from('portfolios')
            .select('slug')
            .eq('is_published', true)
            .order('display_order')
            .limit(1);
            
          if (defaultError) throw defaultError;
          
          if (defaultPortfolios && defaultPortfolios.length > 0) {
            console.log(`[PortfolioPage] Redirecting to default portfolio: ${defaultPortfolios[0].slug}`);
            navigate(`/portfolio/${defaultPortfolios[0].slug}`, { replace: true });
            return;
          }
          throw new Error("No portfolios found.");
        }

        // Fetch portfolio by slug - using .limit(1) instead of .single() to prevent "Cannot coerce" errors if duplicates exist
        console.log(`[PortfolioPage] Executing query for portfolio slug: ${slug}`);
        const { data: portDataArr, error: portError } = await supabase
          .from('portfolios')
          .select('*')
          .eq('slug', slug)
          .limit(1);

        if (portError) {
          console.error(`[PortfolioPage] Error fetching portfolio:`, portError);
          throw portError;
        }
        
        if (!portDataArr || portDataArr.length === 0) {
          console.warn(`[PortfolioPage] Portfolio not found for slug: ${slug}`);
          throw new Error("Portfolio not found. It may be unpublished or does not exist.");
        }
        
        const portData = portDataArr[0];
        console.log(`[PortfolioPage] Portfolio found:`, portData.name);
        setPortfolio(portData);

        // Fetch media for this portfolio
        console.log(`[PortfolioPage] Fetching media for portfolio ID: ${portData.id}`);
        const { data: mediaData, error: mediaError } = await supabase
          .from('portfolio_media')
          .select('*')
          .eq('portfolio_id', portData.id)
          .order('display_order', { ascending: true });

        if (mediaError) {
          console.error(`[PortfolioPage] Error fetching portfolio media:`, mediaError);
          throw mediaError;
        }
        
        console.log(`[PortfolioPage] Successfully fetched ${mediaData?.length || 0} media items.`);
        
        // Filter out malformed media
        const validMedia = (mediaData || []).filter(item => item.media_url);
        if (validMedia.length !== (mediaData?.length || 0)) {
          console.warn(`[PortfolioPage] Filtered out ${(mediaData?.length || 0) - validMedia.length} malformed media items.`);
        }

        setMedia(validMedia);
        
      } catch (err) {
        console.error(`[PortfolioPage] Caught error in fetchPortfolioData:`, err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolioData();
  }, [slug, navigate]);

  const handleMediaClick = (index) => {
    setLightboxData({ isOpen: true, index });
  };

  const handleLightboxNavigate = (direction) => {
    setLightboxData(prev => {
      let newIndex = prev.index;
      if (direction === 'prev') {
        newIndex = prev.index > 0 ? prev.index - 1 : media.length - 1;
      } else {
        newIndex = prev.index < media.length - 1 ? prev.index + 1 : 0;
      }
      return { ...prev, index: newIndex };
    });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background pt-32 pb-20 px-4 text-center flex flex-col items-center">
        <div className="max-w-md w-full bg-card p-8 rounded-xl shadow-sm border border-border">
          <h1 className="text-3xl font-bold mb-4 text-destructive">Oops!</h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Link to="/" className="text-primary-foreground bg-primary px-6 py-2 rounded-md hover:bg-primary/90 transition-colors inline-block">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-1" />
          <span className="cursor-default">Portfolio</span>
          {portfolio && (
            <>
              <ChevronRight className="w-4 h-4 mx-1" />
              <span className="text-foreground font-medium">{portfolio.name}</span>
            </>
          )}
        </nav>

        {/* Header */}
        <div className="max-w-3xl space-y-4">
          {loading ? (
            <Skeleton className="h-12 w-64" />
          ) : (
            <h1 className="text-4xl md:text-5xl font-playfair font-bold text-foreground">
              {portfolio?.name}
            </h1>
          )}
          {loading ? (
            <Skeleton className="h-6 w-96" />
          ) : (
            portfolio?.description && (
              <p className="text-lg text-muted-foreground">
                {portfolio.description}
              </p>
            )
          )}
        </div>
        
        {/* Media Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-12">
          {loading ? (
             Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-72 w-full rounded-xl" />)
          ) : media.length === 0 ? (
            <div className="col-span-full py-24 flex flex-col items-center justify-center text-muted-foreground border rounded-xl border-dashed bg-card/50">
              <ImageIcon className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-lg font-medium text-foreground">No media yet</p>
              <p className="text-sm">Check back soon for updates to this collection.</p>
            </div>
          ) : (
            media.map((item, index) => (
              <div 
                key={item.id || index} 
                className="relative aspect-[4/5] md:aspect-[3/4] rounded-xl overflow-hidden cursor-pointer group bg-muted shadow-sm"
                onClick={() => handleMediaClick(index)}
              >
                {item.media_type === 'video' ? (
                  <video src={item.media_url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" muted loop playsInline onMouseEnter={(e) => e.target.play()} onMouseLeave={(e) => e.target.pause()} />
                ) : (
                  <img src={item.media_url} alt={item.title || portfolio.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <h3 className="font-playfair font-semibold text-lg text-white translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    {item.title || portfolio.name}
                  </h3>
                  {item.description && (
                    <p className="text-sm text-gray-200 line-clamp-2 mt-1 translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-75">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>

      {lightboxData.isOpen && (
        <MediaLightbox
          mediaList={media}
          currentIndex={lightboxData.index}
          onClose={() => setLightboxData({ ...lightboxData, isOpen: false })}
          onNavigate={handleLightboxNavigate}
        />
      )}
    </div>
  );
}
