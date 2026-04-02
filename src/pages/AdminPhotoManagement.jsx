
import React, { useEffect, useState } from 'react';
import { useFilmReelPhotos } from '@/hooks/useFilmReelPhotos';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, ArrowUp, ArrowDown, Upload, LogOut, FileImage as ImageIcon, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminPhotoManagement() {
  const { photos, stockPhotos, loading, fetchPhotos, uploadPhoto, deletePhoto, updatePhotoReel, reorderPhotos } = useFilmReelPhotos();
  const [uploading, setUploading] = useState(false);
  const { signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const handleFileUpload = async (e, reel) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    await uploadPhoto(file, reel);
    setUploading(false);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/admin-login');
  };

  const renderReelSection = (reelName) => {
    const userPhotosInReel = photos.filter(p => p.reel_assignment === reelName).sort((a,b) => a.display_order - b.display_order);
    const stockPhotosInReel = stockPhotos.filter(p => p.reel_assignment === reelName).sort((a,b) => a.display_order - b.display_order);
    
    const neededStock = Math.max(0, 7 - userPhotosInReel.length);
    const activeStockPhotos = stockPhotosInReel.slice(0, neededStock);
    
    const combinedPhotos = [
      ...userPhotosInReel.map(p => ({ ...p, isStock: false, url: p.file_url })),
      ...activeStockPhotos.map(p => ({ ...p, isStock: true, url: p.photo_url }))
    ];

    return (
      <div className="mb-8 bg-card p-6 rounded-xl border border-border shadow-sm transition-all">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-playfair font-semibold text-card-foreground flex items-center gap-2">
              {reelName} Reel
              <Badge variant="secondary" className="text-xs font-sans">
                {combinedPhotos.length} Active Photos
              </Badge>
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              User Uploads: {userPhotosInReel.length} | Stock Fallbacks: {neededStock} (Total Stock Available: {stockPhotosInReel.length})
            </p>
          </div>
          <div className="relative">
            <input 
              type="file" 
              accept="image/*" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={(e) => handleFileUpload(e, reelName)}
              disabled={uploading}
            />
            <Button variant="outline" size="sm" disabled={uploading}>
              <Upload className="w-4 h-4 mr-2" /> Upload Photo
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {combinedPhotos.map((photo, idx) => (
            <div key={photo.id || `stock-${idx}`} className={`bg-background border rounded-lg overflow-hidden group transition-all ${photo.isStock ? 'border-dashed border-muted-foreground/40 opacity-80' : 'border-border'}`}>
              <div className="aspect-[3/2] relative">
                <img src={photo.url} alt={photo.alt_text} className="w-full h-full object-cover photo-warm-filter" />
                
                {photo.isStock ? (
                  <div className="absolute top-2 left-2">
                    <Badge variant="secondary" className="bg-black/60 text-white border-none backdrop-blur-sm shadow-sm">
                      <ImageIcon className="w-3 h-3 mr-1" /> Stock Photo
                    </Badge>
                  </div>
                ) : (
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="icon" variant="secondary" className="w-8 h-8 shadow-sm" onClick={() => deletePhoto(photo.id, photo.url)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                )}
              </div>
              <div className="p-3">
                <p className="text-sm truncate text-foreground/80 mb-2 font-medium" title={photo.filename || photo.alt_text}>
                  {photo.filename || photo.alt_text}
                </p>
                
                {!photo.isStock && (
                  <div className="flex justify-between items-center">
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="w-6 h-6" onClick={() => reorderPhotos(photo.id, 'up', photo.display_order, reelName)} disabled={idx === 0}>
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="w-6 h-6" onClick={() => reorderPhotos(photo.id, 'down', photo.display_order, reelName)} disabled={idx === userPhotosInReel.length - 1}>
                        <ArrowDown className="w-4 h-4" />
                      </Button>
                    </div>
                    <select 
                      value={photo.reel_assignment}
                      onChange={(e) => updatePhotoReel(photo.id, e.target.value)}
                      className="text-xs border border-border rounded bg-input px-2 py-1 text-foreground"
                    >
                      <option value="Top">Top</option>
                      <option value="Middle">Middle</option>
                      <option value="Bottom">Bottom</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          ))}
          {combinedPhotos.length === 0 && (
            <div className="col-span-full py-8 text-center text-muted-foreground border-2 border-dashed border-border rounded-lg">
              No photos available in this reel
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <header className="bg-card border-b border-border px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <h1 className="text-2xl font-playfair font-bold text-card-foreground">Film Reel Management</h1>
        <Button variant="ghost" onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </header>
      
      <main className="max-w-6xl mx-auto p-6 mt-4">
        {loading && photos.length === 0 && stockPhotos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
            <p>Loading your photos...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-muted/40 p-4 rounded-lg border border-border text-sm text-muted-foreground">
              <strong>Tip:</strong> New uploads automatically replace the default stock photos. To ensure the homepage carousels loop beautifully, each reel should ideally have at least 7 photos.
            </div>
            
            {renderReelSection('Top')}
            {renderReelSection('Middle')}
            {renderReelSection('Bottom')}
          </div>
        )}
      </main>
    </div>
  );
}
