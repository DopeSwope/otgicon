
import { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from '@/components/ui/use-toast';

export function useMediaUploadWithCategory() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle');
  const [currentFile, setCurrentFile] = useState(null);
  const { currentUser } = useAdminAuth();

  const uploadMediaWithCategory = async (file, categoryId, categoryName) => {
    if (!currentUser?.id || !file) return null;
    if (!categoryId) {
      toast({ title: "Validation Error", description: "Category is required before uploading.", variant: "destructive" });
      return null;
    }

    setIsUploading(true);
    setProgress(0);
    setStatus('uploading');
    setCurrentFile(file.name);

    try {
      const progressInterval = setInterval(() => {
        setProgress(prev => (prev >= 90 ? prev : prev + 10));
      }, 300);

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 10)}.${fileExt}`;
      const filePath = `${currentUser.id}/${fileName}`;
      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';

      // Upload to standard media bucket for raw file access
      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      clearInterval(progressInterval);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(filePath);
      setProgress(100);

      // Insert into media library
      const { data: mediaData, error: dbError } = await supabase.from('media').insert([{
        user_id: currentUser.id,
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        file_type: file.type,
        title: file.name.replace(`.${fileExt}`, ''),
        description: '',
        tags: [categoryName]
      }]).select().single();

      if (dbError) throw dbError;

      // Link to portfolio
      const { error: portfolioError } = await supabase.from('portfolio_media').insert([{
        portfolio_id: categoryId,
        media_url: publicUrl,
        media_type: mediaType,
        title: mediaData.title,
        category_tag: categoryName,
        display_order: 0
      }]);

      if (portfolioError) throw portfolioError;

      setStatus('success');
      toast({ 
        title: "Upload Complete", 
        description: `Added to ${categoryName} portfolio.` 
      });

      setTimeout(() => {
        setIsUploading(false);
        setProgress(0);
        setStatus('idle');
        setCurrentFile(null);
      }, 2000);

      return { ...mediaData, publicUrl };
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

  return { uploadMediaWithCategory, isUploading, progress, status, currentFile };
}
