
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';

export function useMediaTags() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);

  const getAllTags = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch from media table to get actively used tags
      const { data, error } = await supabase.from('media').select('tags').not('tags', 'is', null);
      if (error) throw error;
      
      const allTags = data.reduce((acc, curr) => {
        if (curr.tags && Array.isArray(curr.tags)) {
          curr.tags.forEach(tag => acc.add(tag));
        }
        return acc;
      }, new Set());
      
      const uniqueTags = Array.from(allTags).sort();
      setTags(uniqueTags);
      return uniqueTags;
    } catch (error) {
      console.error('Error fetching tags:', error);
      toast({ title: 'Error', description: 'Failed to load tags.', variant: 'destructive' });
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const getMediaByTag = async (tag) => {
    try {
      const { data, error } = await supabase
        .from('media')
        .select('*')
        .contains('tags', [tag])
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      
      return data.map(item => ({
        ...item,
        publicUrl: supabase.storage.from('media').getPublicUrl(item.file_path).data.publicUrl
      }));
    } catch (error) {
      console.error('Error fetching media by tag:', error);
      return [];
    }
  };

  const getMediaByTags = async (tagsArray) => {
    if (!tagsArray || tagsArray.length === 0) return [];
    try {
      const { data, error } = await supabase
        .from('media')
        .select('*')
        .contains('tags', tagsArray)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      
      return data.map(item => ({
        ...item,
        publicUrl: supabase.storage.from('media').getPublicUrl(item.file_path).data.publicUrl
      }));
    } catch (error) {
      console.error('Error fetching media by tags:', error);
      return [];
    }
  };

  const addTagToMedia = async (mediaId, tag) => {
    try {
      const { data: currentMedia } = await supabase.from('media').select('tags').eq('id', mediaId).single();
      const currentTags = currentMedia?.tags || [];
      if (currentTags.includes(tag)) return { success: true };
      
      const newTags = [...currentTags, tag];
      const { error } = await supabase.from('media').update({ tags: newTags }).eq('id', mediaId);
      if (error) throw error;
      
      return { success: true };
    } catch (error) {
      console.error('Error adding tag:', error);
      return { success: false, error };
    }
  };

  const removeTagFromMedia = async (mediaId, tag) => {
    try {
      const { data: currentMedia } = await supabase.from('media').select('tags').eq('id', mediaId).single();
      const currentTags = currentMedia?.tags || [];
      const newTags = currentTags.filter(t => t !== tag);
      
      const { error } = await supabase.from('media').update({ tags: newTags }).eq('id', mediaId);
      if (error) throw error;
      
      return { success: true };
    } catch (error) {
      console.error('Error removing tag:', error);
      return { success: false, error };
    }
  };

  const bulkAddTags = async (mediaIds, tagsArray) => {
    try {
      // In a real app, you'd use a stored procedure or edge function for true bulk updates.
      // For now, doing it sequentially.
      for (const id of mediaIds) {
        const { data: currentMedia } = await supabase.from('media').select('tags').eq('id', id).single();
        const currentTags = currentMedia?.tags || [];
        const newTags = Array.from(new Set([...currentTags, ...tagsArray]));
        await supabase.from('media').update({ tags: newTags }).eq('id', id);
      }
      toast({ title: 'Success', description: 'Tags applied successfully.' });
      return { success: true };
    } catch (error) {
      console.error('Error bulk adding tags:', error);
      toast({ title: 'Error', description: 'Failed to bulk add tags.', variant: 'destructive' });
      return { success: false, error };
    }
  };

  return {
    tags,
    loading,
    getAllTags,
    getMediaByTag,
    getMediaByTags,
    addTagToMedia,
    removeTagFromMedia,
    bulkAddTags
  };
}
