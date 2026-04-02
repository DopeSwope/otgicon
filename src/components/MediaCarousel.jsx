import React from 'react';
import { Plus } from 'lucide-react';
import PortfolioCard from './PortfolioCard';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

export default function MediaCarousel({ items, mediaType, onAddMedia, onItemClick }) {
  const { isAdmin } = useAuth();

  return (
    <div className="w-full my-12 relative px-4 md:px-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-2xl md:text-3xl font-bold uppercase tracking-wider text-white">
          {mediaType === 'video' ? 'Featured Videos' : 'Photography'}
        </h3>
        
        {isAdmin && onAddMedia && (
          <Button 
            onClick={() => onAddMedia(mediaType)} 
            className="bg-primary hover:bg-primary/80 text-white gap-2"
          >
            <Plus size={16} /> Add {mediaType === 'video' ? 'Video' : 'Photo'}
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-12 text-center bg-white/5 rounded-xl border border-white/10">
          <p className="text-white/50 mb-4">No {mediaType}s available yet.</p>
          {isAdmin && onAddMedia && (
            <Button variant="outline" onClick={() => onAddMedia(mediaType)}>
              Upload First {mediaType}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {items.map((item) => (
            <div key={item.id} className="flex justify-center">
              <PortfolioCard project={item} onClick={onItemClick} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}