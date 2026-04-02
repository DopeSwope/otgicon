
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

export function usePortfolioMedia() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchPortfolioMedia = useCallback(async (portfolioId) => {
    if (!portfolioId) {
      setMedia([]);
      return [];
    }
    
    setLoading(true);
    try {
      // Always expect an array of results
      const { data, error } = await supabase
        .from('portfolio_media')
        .select('*')
        .eq('portfolio_id', portfolioId)
        .order('display_order', { ascending: true });
        
      if (error) throw error;
      
      const results = data || [];
      setMedia(results);
      return results;
    } catch (err) {
      console.error("Error fetching portfolio media:", err);
      toast({ title: 'Error fetching media', description: err.message, variant: 'destructive' });
      return [];
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const uploadMedia = async (portfolioId, file, metadata) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${portfolioId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('portfolio-media')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('portfolio-media')
        .getPublicUrl(filePath);

      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';

      const { error: dbError } = await supabase.from('portfolio_media').insert([{
        portfolio_id: portfolioId,
        media_url: publicUrl,
        media_type: mediaType,
        title: metadata.title || file.name,
        description: metadata.description || '',
        display_order: media.length
      }]);

      if (dbError) throw dbError;
      
      toast({ title: 'Success', description: 'Media uploaded successfully.' });
      fetchPortfolioMedia(portfolioId);
      return true;
    } catch (err) {
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
      return false;
    }
  };

  const updateMedia = async (id, data, portfolioId) => {
    try {
      const { error } = await supabase.from('portfolio_media').update(data).eq('id', id);
      if (error) throw error;
      toast({ title: 'Success', description: 'Media updated.' });
      if (portfolioId) fetchPortfolioMedia(portfolioId);
      return true;
    } catch (err) {
      toast({ title: 'Update failed', description: err.message, variant: 'destructive' });
      return false;
    }
  };

  const deleteMedia = async (id, portfolioId) => {
    try {
      const { error } = await supabase.from('portfolio_media').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Success', description: 'Media deleted.' });
      if (portfolioId) fetchPortfolioMedia(portfolioId);
      return true;
    } catch (err) {
      toast({ title: 'Deletion failed', description: err.message, variant: 'destructive' });
      return false;
    }
  };

  const reorderMedia = async (reorderedItems, portfolioId) => {
    try {
      const updates = reorderedItems.map((item, index) => ({
        id: item.id,
        portfolio_id: portfolioId,
        media_url: item.media_url,
        media_type: item.media_type,
        display_order: index,
      }));
      const { error } = await supabase.from('portfolio_media').upsert(updates);
      if (error) throw error;
      fetchPortfolioMedia(portfolioId);
    } catch (err) {
      toast({ title: 'Reorder failed', description: err.message, variant: 'destructive' });
    }
  };

  return { media, loading, fetchPortfolioMedia, uploadMedia, updateMedia, deleteMedia, reorderMedia };
}
