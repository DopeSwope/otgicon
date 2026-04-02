
import { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from '@/components/ui/use-toast';

export function useMediaUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // 'idle' | 'uploading' | 'success' | 'error'
  const [currentFile, setCurrentFile] = useState(null);
  const { currentUser } = useAdminAuth();

  const uploadMedia = async (file) => {
    if (!currentUser?.id || !file) return null;
    
    setIsUploading(true);
    setProgress(0);
    setStatus('uploading');
    setCurrentFile(file.name);

    try {
      // Simulate progress for smoother UI (since Supabase standard upload doesn't expose precise progress)
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) return prev;
          return prev + 10;
        });
      }, 300);

      const fileExt = file.name.split('.').pop();
      const randomString = Math.random().toString(36).substring(2, 10);
      const fileName = `${Date.now()}_${randomString}.${fileExt}`;
      const filePath = `${currentUser.id}/${fileName}`;
      const fileType = file.type;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      clearInterval(progressInterval);

      if (uploadError) throw uploadError;

      setProgress(100);

      // Insert into database
      const { data: dbData, error: dbError } = await supabase.from('media').insert([{
        user_id: currentUser.id,
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        file_type: fileType,
        title: file.name.replace(`.${fileExt}`, ''),
        description: '',
        tags: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }]).select().single();

      if (dbError) {
        // Rollback storage if db fails
        await supabase.storage.from('media').remove([filePath]);
        throw dbError;
      }

      setStatus('success');
      toast({ title: "Upload Complete", description: `${file.name} uploaded successfully.` });
      
      setTimeout(() => {
        setIsUploading(false);
        setProgress(0);
        setStatus('idle');
        setCurrentFile(null);
      }, 2000);

      return dbData;
    } catch (error) {
      console.error(`Error uploading ${file.name}:`, error);
      setStatus('error');
      toast({ title: "Upload Failed", description: error.message || "An error occurred.", variant: "destructive" });
      
      setTimeout(() => {
        setIsUploading(false);
        setProgress(0);
        setStatus('idle');
        setCurrentFile(null);
      }, 3000);
      
      return null;
    }
  };

  return {
    uploadMedia,
    isUploading,
    progress,
    status,
    currentFile
  };
}
