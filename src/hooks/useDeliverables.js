import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

export function useDeliverables(projectId) {
  const [deliverables, setDeliverables] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const getDeliverables = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('deliverables')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDeliverables(data || []);
    } catch (error) {
      console.error('Error fetching deliverables:', error);
      toast({ title: 'Error loading deliverables', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [projectId, toast]);

  const uploadDeliverable = async (file) => {
    if (!file || !projectId) return { success: false };
    
    try {
      const fileName = `${projectId}/${Date.now()}-${file.name}`;
      
      const { error: uploadError } = await supabase.storage
        .from('deliverables')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('deliverables')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase
        .from('deliverables')
        .insert([{
          project_id: projectId,
          file_name: file.name,
          file_url: publicUrl,
          file_size: file.size
        }]);

      if (dbError) throw dbError;

      toast({ title: `${file.name} uploaded successfully` });
      await getDeliverables();
      return { success: true };
    } catch (error) {
      console.error('Error uploading deliverable:', error);
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
      return { success: false };
    }
  };

  const deleteDeliverable = async (deliverableId, fileUrl) => {
    try {
      // Extract file path from URL
      const urlParts = fileUrl.split('/deliverables/');
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from('deliverables').remove([filePath]);
      }

      const { error } = await supabase
        .from('deliverables')
        .delete()
        .eq('id', deliverableId);

      if (error) throw error;

      toast({ title: 'Deliverable removed' });
      await getDeliverables();
      return { success: true };
    } catch (error) {
      console.error('Error deleting deliverable:', error);
      toast({ title: 'Failed to delete', variant: 'destructive' });
      return { success: false };
    }
  };

  const downloadDeliverable = async (deliverable, userId) => {
    try {
      // Log download
      if (userId) {
        await supabase.from('download_logs').insert([{
          deliverable_id: deliverable.id,
          user_id: userId
        }]);
      }

      // Trigger download
      const response = await fetch(deliverable.file_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = deliverable.file_name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({ title: 'Download started' });
    } catch (error) {
      console.error('Download error:', error);
      toast({ title: 'Download failed', variant: 'destructive' });
    }
  };

  return {
    deliverables,
    loading,
    getDeliverables,
    uploadDeliverable,
    deleteDeliverable,
    downloadDeliverable
  };
}