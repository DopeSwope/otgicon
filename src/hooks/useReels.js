
import { useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';

export function useReels() {
  const fetchReels = useCallback(async ({ activeOnly = false } = {}) => {
    try {
      let query = supabase
        .from('reels')
        .select(`
          *,
          media_reels (
            id,
            "order",
            media (*)
          )
        `)
        .order('display_order', { ascending: true });

      if (activeOnly) {
        query = query.eq('is_active', true);
      }

      const { data, error } = await query;
      if (error) throw error;

      return data.map(reel => {
        const sortedMedia = (reel.media_reels || [])
          .sort((a, b) => a.order - b.order)
          .map(mr => {
            if (!mr.media) return null;
            return {
              ...mr.media,
              reel_item_id: mr.id,
              order: mr.order,
              publicUrl: supabase.storage.from('media').getPublicUrl(mr.media.file_path).data.publicUrl
            };
          })
          .filter(Boolean);

        return { ...reel, media_items: sortedMedia };
      });
    } catch (err) {
      console.error('Error fetching reels:', err);
      toast({ title: 'Error', description: 'Failed to fetch reels.', variant: 'destructive' });
      return [];
    }
  }, []);

  const getRandomActiveReel = async () => {
    try {
      const { data, error } = await supabase
        .from('reels')
        .select('id, name')
        .eq('is_active', true);
        
      if (error) throw error;
      if (!data || data.length === 0) return null;
      
      const randomIndex = Math.floor(Math.random() * data.length);
      return data[randomIndex];
    } catch (err) {
      console.error('Error getting random reel:', err);
      return null;
    }
  };

  const addMediaToReel = async (mediaId, reelId, order = 999) => {
    try {
      const { data, error } = await supabase
        .from('media_reels')
        .insert([{ media_id: mediaId, reel_id: reelId, '"order"': order }])
        .select()
        .single();
        
      if (error) throw error;
      return { success: true, data };
    } catch (err) {
      console.error('Error adding media to reel:', err);
      return { success: false, error: err };
    }
  };

  const removeMediaFromReel = async (mediaId, reelId) => {
    try {
      const { error } = await supabase
        .from('media_reels')
        .delete()
        .eq('media_id', mediaId)
        .eq('reel_id', reelId);
        
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Error removing media from reel:', err);
      return { success: false, error: err };
    }
  };

  const reorderMediaInReel = async (mediaId, reelId, newOrder) => {
    try {
      const { error } = await supabase
        .from('media_reels')
        .update({ '"order"': newOrder })
        .eq('media_id', mediaId)
        .eq('reel_id', reelId);
        
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Error reordering media in reel:', err);
      return { success: false, error: err };
    }
  };

  const updateBulkOrder = async (reelId, orderedMediaIds) => {
    try {
      for (let i = 0; i < orderedMediaIds.length; i++) {
        await supabase
          .from('media_reels')
          .update({ '"order"': i })
          .eq('media_id', orderedMediaIds[i])
          .eq('reel_id', reelId);
      }
      return { success: true };
    } catch (err) {
      console.error('Error bulk reordering:', err);
      return { success: false };
    }
  };

  const createReel = async (payload) => {
    try {
      const { error } = await supabase.from('reels').insert([payload]);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Error creating reel:', err);
      return { success: false, error: err };
    }
  };

  const updateReel = async (id, payload) => {
    try {
      const { error } = await supabase.from('reels').update(payload).eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Error updating reel:', err);
      return { success: false, error: err };
    }
  };

  const deleteReel = async (id) => {
    try {
      const { error } = await supabase.from('reels').delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Error deleting reel:', err);
      return { success: false, error: err };
    }
  };

  return {
    fetchReels,
    getRandomActiveReel,
    addMediaToReel,
    removeMediaFromReel,
    reorderMediaInReel,
    updateBulkOrder,
    createReel,
    updateReel,
    deleteReel
  };
}
