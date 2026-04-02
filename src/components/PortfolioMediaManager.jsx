
import React, { useState, useEffect } from 'react';
import { usePortfolioMedia } from '@/hooks/usePortfolioMedia';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import MediaUploadModal from './MediaUploadModal';

export default function PortfolioMediaManager({ portfolio, onBack }) {
  const { media, loading, fetchPortfolioMedia, uploadMedia, deleteMedia, reorderMedia } = usePortfolioMedia();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  useEffect(() => {
    if (portfolio?.id) {
      fetchPortfolioMedia(portfolio.id);
    }
  }, [portfolio, fetchPortfolioMedia]);

  const handleUpload = async (file, metadata) => {
    await uploadMedia(portfolio.id, file, metadata);
    setIsUploadModalOpen(false);
  };

  const handleMove = (index, direction) => {
    const newMedia = [...media];
    if (direction === 'up' && index > 0) {
      [newMedia[index - 1], newMedia[index]] = [newMedia[index], newMedia[index - 1]];
      reorderMedia(newMedia, portfolio.id);
    } else if (direction === 'down' && index < newMedia.length - 1) {
      [newMedia[index + 1], newMedia[index]] = [newMedia[index], newMedia[index + 1]];
      reorderMedia(newMedia, portfolio.id);
    }
  };

  if (!portfolio) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="ghost" onClick={onBack} className="mb-2 -ml-4">&larr; Back to Portfolios</Button>
          <h2 className="text-2xl font-playfair font-bold">Manage Media: {portfolio.name}</h2>
        </div>
        <Button onClick={() => setIsUploadModalOpen(true)}><Plus className="w-4 h-4 mr-2" /> Add Media</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin" /></div>
      ) : media.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground border rounded-lg border-dashed">No media in this portfolio yet.</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item, index) => (
            <Card key={item.id} className="overflow-hidden group">
              <div className="relative aspect-video bg-muted">
                {item.media_type === 'video' ? (
                  <video src={item.media_url} className="w-full h-full object-cover" />
                ) : (
                  <img src={item.media_url} alt={item.title} className="w-full h-full object-cover" />
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button variant="secondary" size="icon" className="h-8 w-8" onClick={() => handleMove(index, 'up')} disabled={index === 0}>
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button variant="secondary" size="icon" className="h-8 w-8" onClick={() => handleMove(index, 'down')} disabled={index === media.length - 1}>
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => {
                    if(window.confirm('Delete this media?')) deleteMedia(item.id, portfolio.id);
                  }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-3 text-sm">
                <p className="font-medium truncate">{item.title}</p>
                <p className="text-xs text-muted-foreground capitalize">{item.media_type}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <MediaUploadModal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} onUpload={handleUpload} />
    </div>
  );
}
