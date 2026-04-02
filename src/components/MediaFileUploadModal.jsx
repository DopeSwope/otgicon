import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud } from 'lucide-react';
import BulkMediaUploadPreview from './BulkMediaUploadPreview';
import BulkMediaUploadProgress from './BulkMediaUploadProgress';
import { useMediaBulkUpload } from '@/hooks/useMediaBulkUpload';
import { MAX_FILE_SIZE_MB, isFileSizeValid, getFileSizeErrorMessage } from '@/lib/uploadConfig';

export default function MediaFileUploadModal({ onSuccess }) {
  const [step, setStep] = useState('select'); // 'select' | 'preview' | 'uploading' | 'done'
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const { isUploading, progress, results, bulkUpload, retryUpload } = useMediaBulkUpload();

  useEffect(() => {
    // Cleanup object URLs on unmount
    return () => {
      selectedFiles.forEach(f => {
        if (f.preview) URL.revokeObjectURL(f.preview);
      });
    };
  }, []);

  const validateFile = (file) => {
    const validImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const validVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];

    const isImage = validImageTypes.includes(file.type);
    const isVideo = validVideoTypes.includes(file.type);

    if (!isImage && !isVideo) return "Invalid format. Use JPG, PNG, WEBP, GIF, MP4, WEBM, or MOV.";
    if (!isFileSizeValid(file)) return getFileSizeErrorMessage(file.size);
    
    return null; // Valid
  };

  const processFiles = (fileList) => {
    const newFiles = Array.from(fileList).map(file => {
      const error = validateFile(file);
      const isVideo = file.type.startsWith('video/');
      return {
        id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        type: isVideo ? 'video' : 'image',
        preview: isVideo ? null : URL.createObjectURL(file),
        error
      };
    });

    setSelectedFiles(prev => [...prev, ...newFiles]);
    setStep('preview');
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      e.target.value = '';
    }
  };

  const removeFile = (id) => {
    setSelectedFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove?.preview) URL.revokeObjectURL(fileToRemove.preview);
      const updated = prev.filter(f => f.id !== id);
      if (updated.length === 0) setStep('select');
      return updated;
    });
  };

  const clearAll = () => {
    selectedFiles.forEach(f => {
      if (f.preview) URL.revokeObjectURL(f.preview);
    });
    setSelectedFiles([]);
    setStep('select');
  };

  const startUpload = async () => {
    const validFiles = selectedFiles.filter(f => !f.error);
    if (validFiles.length === 0) return;
    
    setStep('uploading');
    await bulkUpload(validFiles);
  };

  const handleDone = () => {
    if (results && results.successCount > 0) {
      onSuccess(results.successCount);
    } else {
      clearAll();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {step === 'select' && (
        <div 
          className={`flex-1 border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[350px] ${dragActive ? 'border-primary bg-primary/5' : 'border-border bg-input/20 hover:bg-input/50'}`}
          onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input ref={fileInputRef} type="file" className="hidden" accept="image/*,video/*" multiple onChange={handleChange} />
          
          <div className="w-20 h-20 bg-background rounded-full shadow-sm flex items-center justify-center mb-6 text-primary">
            <UploadCloud size={40} />
          </div>
          <h3 className="text-2xl font-bold mb-2">Drag & Drop Media Files</h3>
          <p className="text-muted-foreground mb-2">Upload multiple photos and videos at once.</p>
          <div className="flex gap-2 justify-center text-xs text-muted-foreground mb-8">
            <span className="bg-secondary px-2 py-1 rounded">JPG, PNG, WEBP, GIF</span>
            <span className="bg-secondary px-2 py-1 rounded">MP4, WEBM, MOV</span>
            <span className="bg-secondary px-2 py-1 rounded">Max {MAX_FILE_SIZE_MB}MB</span>
          </div>
          
          <button className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors pointer-events-none">
            Browse Files
          </button>
        </div>
      )}

      {step === 'preview' && (
        <BulkMediaUploadPreview 
          files={selectedFiles}
          onRemove={removeFile}
          onClearAll={clearAll}
          onUpload={startUpload}
        />
      )}

      {(step === 'uploading' || step === 'done') && (
        <BulkMediaUploadProgress 
          files={selectedFiles}
          progressState={progress}
          onDone={handleDone}
          onRetry={retryUpload}
        />
      )}
    </div>
  );
}