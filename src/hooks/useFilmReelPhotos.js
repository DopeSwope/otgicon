
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

export function useFilmReelPhotos() {
  const [loading, setLoading] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [stockPhotos, setStockPhotos] = useState([]);
  const { toast } = useToast();

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const [userPhotosRes, stockPhotosRes] = await Promise.all([
        supabase
          .from('film_reel_photos')
          .select('*')
          .order('reel_assignment')
          .order('display_order'),
        supabase
          .from('stock_photos')
          .select('*')
          .order('reel_assignment')
          .order('display_order')
      ]);

      if (userPhotosRes.error) throw userPhotosRes.error;
      if (stockPhotosRes.error) throw stockPhotosRes.error;

      setPhotos(userPhotosRes.data || []);
      setStockPhotos(stockPhotosRes.data || []);
      
      return { userPhotos: userPhotosRes.data, stockPhotos: stockPhotosRes.data };
    } catch (err) {
      console.error('Error fetching photos:', err);
      toast({ title: 'Error', description: 'Failed to fetch photos', variant: 'destructive' });
      return { userPhotos: [], stockPhotos: [] };
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const uploadPhoto = async (file, reelAssignment = 'Top') => {
    setLoading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `reels/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('film-reel-photos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('film-reel-photos')
        .getPublicUrl(filePath);

      const { data, error: dbError } = await supabase
        .from('film_reel_photos')
        .insert([{
          filename: file.name,
          file_url: publicUrl,
          reel_assignment: reelAssignment,
          alt_text: file.name,
          description: ''
        }])
        .select()
        .single();

      if (dbError) throw dbError;
      
      toast({ title: 'Success', description: 'Photo uploaded successfully' });
      await fetchPhotos();
      return data;
    } catch (err) {
      console.error('Upload error:', err);
      toast({ title: 'Upload Failed', description: err.message, variant: 'destructive' });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deletePhoto = async (photoId, fileUrl) => {
    setLoading(true);
    try {
      const filePath = fileUrl.split('film-reel-photos/')[1];
      if (filePath) {
        await supabase.storage.from('film-reel-photos').remove([filePath]);
      }
      
      const { error } = await supabase.from('film_reel_photos').delete().eq('id', photoId);
      if (error) throw error;

      toast({ title: 'Success', description: 'Photo deleted' });
      await fetchPhotos();
    } catch (err) {
      console.error('Delete error:', err);
      toast({ title: 'Error', description: 'Failed to delete photo', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const updatePhotoReel = async (photoId, newReel) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('film_reel_photos')
        .update({ reel_assignment: newReel })
        .eq('id', photoId);
      if (error) throw error;
      await fetchPhotos();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update reel assignment', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const reorderPhotos = async (photoId, direction, currentOrder, reel) => {
    const reelPhotos = photos.filter(p => p.reel_assignment === reel).sort((a,b) => a.display_order - b.display_order);
    const currentIndex = reelPhotos.findIndex(p => p.id === photoId);
    if ((direction === 'up' && currentIndex === 0) || (direction === 'down' && currentIndex === reelPhotos.length - 1)) return;
    
    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const swapPhoto = reelPhotos[swapIndex];

    try {
      await supabase.from('film_reel_photos').update({ display_order: swapPhoto.display_order }).eq('id', photoId);
      await supabase.from('film_reel_photos').update({ display_order: currentOrder }).eq('id', swapPhoto.id);
      await fetchPhotos();
    } catch(err) {
      toast({ title: 'Error', description: 'Failed to reorder', variant: 'destructive' });
    }
  };

  return { photos, stockPhotos, loading, fetchPhotos, uploadPhoto, deletePhoto, updatePhotoReel, reorderPhotos };
}
