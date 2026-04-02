
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Loader2, Image as ImageIcon, Video, AlertCircle, Youtube, Link as LinkIcon } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { MAX_FILE_SIZE_MB, formatFileSize, isFileSizeValid, getFileSizeErrorMessage } from '@/lib/uploadConfig';
import { extractVideoId, getYouTubeThumbnailUrl, isValidYouTubeUrl } from '@/lib/youtubeUtils';

export default function AddMediaModal({ isOpen, onClose, mediaType, onSuccess }) {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'youtube'
  const [file, setFile] = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeTitle, setYoutubeTitle] = useState('');
  const [youtubePreview, setYoutubePreview] = useState(null);
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [fileError, setFileError] = useState(null);
  const fileInputRef = useRef(null);
  const { toast } = useToast();

  useEffect(() => {
    if (activeTab === 'youtube' && youtubeUrl) {
      const id = extractVideoId(youtubeUrl);
      if (id) {
        setYoutubePreview(getYouTubeThumbnailUrl(id));
        setFileError(null);
      } else {
        setYoutubePreview(null);
        if (youtubeUrl.length > 5) {
          setFileError('Invalid YouTube URL');
        }
      }
    } else {
      setYoutubePreview(null);
      setFileError(null);
    }
  }, [youtubeUrl, activeTab]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (!isFileSizeValid(selectedFile)) {
        setFileError(getFileSizeErrorMessage(selectedFile.size));
        setFile(null);
      } else {
        setFileError(null);
        setFile(selectedFile);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (activeTab === 'upload') {
      if (!file) {
        toast({ title: 'Please select a valid file', variant: 'destructive' });
        return;
      }
      if (!isFileSizeValid(file)) {
        toast({ title: 'File too large', description: getFileSizeErrorMessage(file.size), variant: 'destructive' });
        return;
      }
    } else if (activeTab === 'youtube') {
      if (!isValidYouTubeUrl(youtubeUrl)) {
        toast({ title: 'Invalid YouTube URL', variant: 'destructive' });
        return;
      }
    }

    setIsUploading(true);
    try {
      const tagsArray = tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      let insertData = {
        description: description,
        tags: tagsArray,
        is_published: true,
        created_at: new Date().toISOString()
      };

      if (activeTab === 'upload') {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('portfolio-items')
          .upload(fileName, file, { cacheControl: '3600', upsert: false });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('portfolio-items')
          .getPublicUrl(fileName);
          
        insertData.featured_image_url = urlData.publicUrl;
        insertData.media_type = mediaType;
      } else {
        const videoId = extractVideoId(youtubeUrl);
        const thumbUrl = getYouTubeThumbnailUrl(videoId);
        
        insertData.media_type = 'youtube';
        insertData.youtube_url = youtubeUrl;
        insertData.video_id = videoId;
        insertData.youtube_thumbnail_url = thumbUrl;
        insertData.youtube_title = youtubeTitle || `YouTube Video ${videoId}`;
        insertData.title = youtubeTitle; // also save to main title for backward compatibility
        insertData.featured_image_url = thumbUrl; // fallback
      }

      const { error: dbError } = await supabase
        .from('portfolio_projects')
        .insert([insertData]);

      if (dbError) throw dbError;

      toast({ title: 'Media added successfully!' });
      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding media:', error);
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setYoutubeUrl('');
    setYoutubeTitle('');
    setYoutubePreview(null);
    setDescription('');
    setTagsInput('');
    setFileError(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex justify-between items-center p-5 border-b border-border bg-muted/30">
              <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                {activeTab === 'upload' ? (mediaType === 'video' ? <Video size={20} /> : <ImageIcon size={20} />) : <Youtube size={20} className="text-red-500" />}
                Add Media
              </h3>
              <button onClick={() => { resetForm(); onClose(); }} className="text-foreground/50 hover:text-foreground transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex border-b border-border">
              <button
                className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'upload' ? 'border-primary text-primary' : 'border-transparent text-foreground/60 hover:text-foreground'}`}
                onClick={() => { setActiveTab('upload'); setFileError(null); }}
              >
                File Upload
              </button>
              <button
                className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors flex justify-center items-center gap-2 ${activeTab === 'youtube' ? 'border-red-500 text-red-500' : 'border-transparent text-foreground/60 hover:text-foreground'}`}
                onClick={() => { setActiveTab('youtube'); setFileError(null); }}
              >
                <Youtube size={16} /> YouTube Video
              </button>
            </div>

            <div className="overflow-y-auto custom-scrollbar p-5">
              <form id="media-form" onSubmit={handleSubmit} className="space-y-4">
                {activeTab === 'upload' ? (
                  <div>
                    <label className="block text-sm font-medium text-foreground/70 mb-1">
                      Upload File * ({MAX_FILE_SIZE_MB} MB max)
                    </label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${fileError ? 'border-destructive bg-destructive/5' : 'border-border hover:border-primary bg-input/50'}`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept={mediaType === 'video' ? "video/*" : "image/*"}
                        className="hidden" 
                      />
                      <Upload size={24} className={fileError ? "text-destructive mb-2" : "text-foreground/50 mb-2"} />
                      <p className="text-sm font-medium text-center">
                        {file ? `${file.name} (${formatFileSize(file.size)})` : `Click to browse for ${mediaType}`}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground/70 mb-1">
                        YouTube URL *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <LinkIcon size={16} className="text-foreground/40" />
                        </div>
                        <input
                          type="text"
                          value={youtubeUrl}
                          onChange={(e) => setYoutubeUrl(e.target.value)}
                          placeholder="https://youtube.com/watch?v=..."
                          className={`admin-input pl-10 ${fileError ? 'border-destructive focus:border-destructive' : ''}`}
                        />
                      </div>
                    </div>

                    {youtubePreview && (
                      <div className="rounded-lg overflow-hidden border border-border aspect-video bg-black relative">
                        <img src={youtubePreview} alt="YouTube Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <div className="w-12 h-8 bg-red-600 rounded-xl flex items-center justify-center shadow-lg">
                            <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-white border-b-[6px] border-b-transparent ml-1"></div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-foreground/70 mb-1">Video Title (Optional)</label>
                      <input 
                        type="text" 
                        value={youtubeTitle} 
                        onChange={e => setYoutubeTitle(e.target.value)} 
                        placeholder="e.g. My Awesome Showreel"
                        className="admin-input" 
                      />
                    </div>
                  </div>
                )}

                {fileError && (
                  <p className="text-xs text-destructive mt-2 flex items-center gap-1">
                    <AlertCircle size={14} /> {fileError}
                  </p>
                )}

                <div>
                  <label className="block text-sm font-medium text-foreground/70 mb-1">Tags (comma separated)</label>
                  <input 
                    type="text" 
                    value={tagsInput} 
                    onChange={e => setTagsInput(e.target.value)} 
                    placeholder="e.g. commercial, 3d, animation"
                    className="admin-input" 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground/70 mb-1">Description (Optional)</label>
                  <textarea 
                    value={description} 
                    onChange={e => setDescription(e.target.value)} 
                    placeholder="Add a brief description..."
                    className="admin-input h-24 resize-none" 
                  />
                </div>
              </form>
            </div>
            
            <div className="flex justify-end gap-3 p-4 border-t border-border bg-muted/20">
              <button type="button" onClick={() => { resetForm(); onClose(); }} className="px-4 py-2 text-sm text-foreground/70 hover:text-foreground transition-colors">
                Cancel
              </button>
              <button 
                type="submit" 
                form="media-form"
                disabled={isUploading || (activeTab === 'upload' ? (!file || fileError) : (!isValidYouTubeUrl(youtubeUrl) || fileError))} 
                className="admin-btn-primary min-w-[120px]"
              >
                {isUploading ? (
                  <><Loader2 size={16} className="animate-spin" /> Saving...</>
                ) : (
                  'Save Media'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
