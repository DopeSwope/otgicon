import React, { useState, useRef } from 'react';
import { UploadCloud, X, FileImage, FileVideo, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { MAX_FILE_SIZE, MAX_FILE_SIZE_MB, formatFileSize, isFileSizeValid, getFileSizeErrorMessage } from '@/lib/uploadConfig';

export default function MediaUploadPanel({ onUpload, isUploading, uploadProgress }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);
  const { toast } = useToast();

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const validateFiles = (files) => {
    const validFiles = [];
    Array.from(files).forEach(file => {
      if (!isFileSizeValid(file)) {
        toast({ title: "File too large", description: getFileSizeErrorMessage(file.size), variant: "destructive" });
      } else if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        toast({ title: "Invalid format", description: `${file.name} is not an image or video.`, variant: "destructive" });
      } else {
        validFiles.push(file);
      }
    });
    return validFiles;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    
    const validFiles = validateFiles(e.dataTransfer.files);
    if (validFiles.length) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
    }
  };

  const handleFileSelect = (e) => {
    const validFiles = validateFiles(e.target.files);
    if (validFiles.length) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUploadSubmit = () => {
    if (selectedFiles.length === 0) return;
    onUpload(selectedFiles, (successCount) => {
      if (successCount > 0) {
        toast({ title: "Upload Complete", description: `Successfully uploaded ${successCount} file(s).` });
        setSelectedFiles([]);
      } else {
        toast({ title: "Upload Failed", description: "Could not upload files.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-4 mb-8 bg-card border border-border p-6 rounded-xl shadow-sm">
      <div 
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer
          ${isDragging ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted/30'}
          ${isUploading ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          multiple 
          accept="image/*,video/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileSelect} 
        />
        <div className="flex flex-col items-center gap-3 text-foreground/60">
          <div className="flex gap-4 mb-2">
            <FileImage size={40} className="text-blue-500/60" />
            <UploadCloud size={48} className="text-primary/80" />
            <FileVideo size={40} className="text-red-500/60" />
          </div>
          <p className="font-bold text-lg text-foreground">Drag & drop media files here</p>
          <p className="text-sm">or click to browse from your computer (Maximum file size: {MAX_FILE_SIZE_MB} MB)</p>
        </div>
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-6">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-semibold text-sm">Selected Files ({selectedFiles.length})</h4>
            <button 
              onClick={() => setSelectedFiles([])}
              disabled={isUploading}
              className="text-xs text-destructive hover:underline disabled:opacity-50"
            >
              Clear All
            </button>
          </div>
          
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
            {selectedFiles.map((file, idx) => {
              const progress = uploadProgress[file.name];
              const isError = progress === -1;
              return (
                <div key={`${file.name}-${idx}`} className="bg-muted p-3 rounded-lg flex items-center gap-3">
                  {file.type.startsWith('video/') ? <FileVideo size={20} className="text-foreground/50" /> : <FileImage size={20} className="text-foreground/50" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-foreground/50">{formatFileSize(file.size)}</p>
                    
                    {isUploading && progress !== undefined && (
                      <div className="w-full bg-border h-1.5 rounded-full mt-2 overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-300 ${isError ? 'bg-destructive' : 'bg-primary'}`}
                          style={{ width: `${isError ? 100 : progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  {!isUploading && (
                    <button onClick={(e) => { e.stopPropagation(); removeFile(idx); }} className="text-foreground/40 hover:text-destructive p-1 rounded-md transition-colors">
                      <X size={16} />
                    </button>
                  )}
                  {isError && <AlertCircle size={16} className="text-destructive" title="Upload failed" />}
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end">
            <button 
              onClick={handleUploadSubmit}
              disabled={isUploading}
              className="admin-btn-primary w-full sm:w-auto flex justify-center items-center gap-2"
            >
              {isUploading ? 'Uploading...' : 'Start Upload'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}