
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/lib/customSupabaseClient';
import { useReels } from '@/hooks/useReels';
import { toast } from '@/components/ui/use-toast';
import { Loader2, Image as ImageIcon, Video } from 'lucide-react';

export default function AddMediaToReelModal({ isOpen, onClose, reel, onAdded }) {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addMediaToReel } = useReels();

  useEffect(() => {
    if (isOpen && reel) {
      fetchAvailableMedia();
      setSelectedIds([]);
    }
  }, [isOpen, reel]);

  const fetchAvailableMedia = async () => {
    setLoading(true);
    try {
      const existingMediaIds = reel.media_items?.map(m => m.id) || [];
      
      const { data, error } = await supabase
        .from('media')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Filter out media already in this reel
      const availableMedia = data.filter(m => !existingMediaIds.includes(m.id)).map(item => ({
        ...item,
        publicUrl: supabase.storage.from('media').getPublicUrl(item.file_path).data.publicUrl
      }));

      setMedia(availableMedia);
    } catch (err) {
      console.error("Error fetching media:", err);
      toast({ title: "Error", description: "Failed to load media.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (!reel || selectedIds.length === 0) return;
    setIsSubmitting(true);

    try {
      // Find current max order to append to the end
      const maxOrder = reel.media_items?.length > 0 
        ? Math.max(...reel.media_items.map(m => m.order)) 
        : -1;

      for (let i = 0; i < selectedIds.length; i++) {
        await addMediaToReel(selectedIds[i], reel.id, maxOrder + 1 + i);
      }

      toast({ title: "Success", description: `Added ${selectedIds.length} items to the reel.` });
      onAdded();
      onClose();
    } catch (err) {
      toast({ title: "Error", description: "Failed to add media.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add Media to "{reel?.name}"</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : media.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No available media to add.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {media.map((item) => (
                <div 
                  key={item.id} 
                  className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all aspect-square ${
                    selectedIds.includes(item.id) ? 'border-primary' : 'border-transparent hover:border-border'
                  }`}
                  onClick={() => toggleSelect(item.id)}
                >
                  <div className="absolute top-2 left-2 z-10 bg-black/40 rounded-sm">
                    <Checkbox 
                      checked={selectedIds.includes(item.id)} 
                      onCheckedChange={() => toggleSelect(item.id)} 
                    />
                  </div>
                  
                  {item.file_type?.startsWith('video/') ? (
                    <video src={item.publicUrl} className="w-full h-full object-cover" />
                  ) : (
                    <img src={item.publicUrl} alt={item.title} className="w-full h-full object-cover" />
                  )}

                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                    <p className="text-xs text-white truncate">{item.title || item.file_name}</p>
                  </div>
                  
                  <div className="absolute top-2 right-2 bg-black/60 p-1 rounded">
                    {item.file_type?.startsWith('video/') ? <Video className="w-3 h-3 text-white" /> : <ImageIcon className="w-3 h-3 text-white" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || selectedIds.length === 0}>
            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Add {selectedIds.length > 0 && `(${selectedIds.length})`} Selected
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
