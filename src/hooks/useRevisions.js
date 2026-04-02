import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

export function useRevisions(projectId) {
  const [revisions, setRevisions] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const getRevisions = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('revisions')
        .select('*')
        .eq('project_id', projectId)
        .order('version_number', { ascending: false });

      if (error) throw error;
      setRevisions(data || []);
    } catch (error) {
      console.error('Error fetching revisions:', error);
      toast({ title: 'Error loading revisions', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [projectId, toast]);

  const getNextVersionNumber = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('revisions')
        .select('version_number')
        .eq('project_id', projectId)
        .order('version_number', { ascending: false })
        .limit(1);
      
      if (error) throw error;
      return data && data.length > 0 ? data[0].version_number + 1 : 1;
    } catch (error) {
      console.error('Error getting next version:', error);
      return 1;
    }
  }, [projectId]);

  const uploadRevision = async (file, notes, userId) => {
    if (!file || !projectId) return { success: false };
    
    try {
      // 1. Get next version number
      const nextVersion = await getNextVersionNumber();
      
      // 2. Upload file to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${projectId}/v${nextVersion}-${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('project-media')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // 3. Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('project-media')
        .getPublicUrl(fileName);

      // 4. Create database entry
      const { error: dbError } = await supabase
        .from('revisions')
        .insert([{
          project_id: projectId,
          version_number: nextVersion,
          media_url: publicUrl,
          notes: notes,
          created_by: userId
        }]);

      if (dbError) throw dbError;

      toast({ title: `Revision v${nextVersion} uploaded successfully` });
      await getRevisions();
      return { success: true };
    } catch (error) {
      console.error('Error uploading revision:', error);
      toast({ title: 'Failed to upload revision', description: error.message, variant: 'destructive' });
      return { success: false };
    }
  };

  return {
    revisions,
    loading,
    getRevisions,
    uploadRevision,
    getNextVersionNumber
  };
}