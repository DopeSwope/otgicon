
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from '@/components/ui/use-toast';

export function useMediaLibrary() {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAdminAuth();

  const fetchMedia = useCallback(async () => {
    if (!currentUser?.id) return;
    
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('media')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });
        
      if (fetchError) throw fetchError;
      
      const mediaWithUrls = data.map(item => ({
        ...item,
        publicUrl: supabase.storage.from('media').getPublicUrl(item.file_path).data.publicUrl
      }));
      
      setMedia(mediaWithUrls || []);
    } catch (err) {
      console.error("Fetch media error:", err);
      setError("Failed to fetch media.");
      toast({ title: "Error", description: "Failed to load media items.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id]);

  const updateMedia = async (id, updates) => {
    try {
      const { data, error: updateError } = await supabase
        .from('media')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
        
      if (updateError) throw updateError;
      
      const updatedMedia = {
        ...data,
        publicUrl: supabase.storage.from('media').getPublicUrl(data.file_path).data.publicUrl
      };
      
      setMedia(prev => prev.map(m => m.id === id ? updatedMedia : m));
      toast({ title: "Success", description: "Media updated successfully." });
      return { success: true, data: updatedMedia };
    } catch (err) {
      console.error("Update media error:", err);
      toast({ title: "Error", description: "Failed to update media.", variant: "destructive" });
      return { success: false, error: err.message };
    }
  };

  const deleteMedia = async (id, filePath) => {
    try {
      if (filePath) {
        const { error: storageError } = await supabase.storage.from('media').remove([filePath]);
        if (storageError) console.error("Storage delete error:", storageError);
      }
      
      const { error: dbError } = await supabase.from('media').delete().eq('id', id);
      if (dbError) throw dbError;
      
      setMedia(prev => prev.filter(m => m.id !== id));
      toast({ title: "Success", description: "Media deleted successfully." });
      return { success: true };
    } catch (err) {
      console.error("Delete media error:", err);
      toast({ title: "Error", description: "Failed to delete media.", variant: "destructive" });
      return { success: false, error: err.message };
    }
  };

  const getStorageUsage = async () => {
    return { usedBytes: 0, totalBytes: 5 * 1024 * 1024 * 1024, fileCount: media.length };
  };

  return { 
    media, 
    loading, 
    error,
    fetchMedia, 
    updateMedia, 
    deleteMedia, 
    getStorageUsage 
  };
}
