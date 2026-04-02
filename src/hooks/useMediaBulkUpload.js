import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useMediaBulkUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState({}); // { [fileId]: { status, progress, error, result } }
  const [results, setResults] = useState(null);

  const simulateProgress = (id) => {
    return setInterval(() => {
      setProgress(prev => {
        const current = prev[id]?.progress || 0;
        if (current >= 90 || prev[id]?.status !== 'uploading') return prev;
        return {
          ...prev,
          [id]: { ...prev[id], progress: current + 10 }
        };
      });
    }, 500);
  };

  const uploadSingleFile = async (fileObj) => {
    const { id, file } = fileObj;
    
    setProgress(prev => ({
      ...prev,
      [id]: { status: 'uploading', progress: 0, error: null }
    }));

    const progressInterval = simulateProgress(id);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `bulk/${fileName}`;

      // Using 'portfolio-items' bucket as it has the required RLS policies
      const { error: uploadError } = await supabase.storage
        .from('portfolio-items')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('portfolio-items')
        .getPublicUrl(filePath);

      const mediaType = file.type.startsWith('video/') ? 'video' : 'photo';
      
      // Auto-generate title from filename
      let title = file.name.replace(/\.[^/.]+$/, "");
      title = title.replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

      const { data: dbData, error: dbError } = await supabase.from('portfolio_projects').insert([{
        title: title,
        description: '',
        featured_image_url: publicUrlData.publicUrl,
        media_type: mediaType,
        tags: ['bulk-upload'],
        is_published: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }]).select();

      if (dbError) throw dbError;

      clearInterval(progressInterval);
      
      setProgress(prev => ({
        ...prev,
        [id]: { status: 'success', progress: 100, error: null, result: dbData[0] }
      }));

      return { success: true, item: dbData[0], id };

    } catch (error) {
      clearInterval(progressInterval);
      setProgress(prev => ({
        ...prev,
        [id]: { status: 'error', progress: 0, error: error.message }
      }));
      return { success: false, error: error.message, id };
    }
  };

  const bulkUpload = useCallback(async (filesList) => {
    setIsUploading(true);
    setResults(null);
    
    // Initialize progress state
    const initialProgress = {};
    filesList.forEach(f => {
      initialProgress[f.id] = { status: 'pending', progress: 0, error: null };
    });
    setProgress(initialProgress);

    // Parallel upload
    const uploadPromises = filesList.map(uploadSingleFile);
    const outcomes = await Promise.all(uploadPromises);

    const successful = outcomes.filter(o => o.success).map(o => o.item);
    const failed = outcomes.filter(o => !o.success);

    const uploadResults = {
      successCount: successful.length,
      failedCount: failed.length,
      successfulItems: successful,
      errors: failed.map(f => ({ id: f.id, error: f.error }))
    };

    setResults(uploadResults);
    setIsUploading(false);
    return uploadResults;
  }, []);

  const retryUpload = async (failedFileObj) => {
    const outcome = await uploadSingleFile(failedFileObj);
    return outcome;
  };

  return {
    isUploading,
    progress,
    results,
    bulkUpload,
    retryUpload
  };
}