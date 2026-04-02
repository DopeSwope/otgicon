
import React, { useCallback, useState, useRef, useEffect } from 'react';
import { UploadCloud, X } from 'lucide-react';
import { useMediaUploadWithCategory } from '@/hooks/useMediaUploadWithCategory';
import { usePortfolioCategories } from '@/hooks/usePortfolioCategories';
import MediaUploadProgress from './MediaUploadProgress';
import CategorySelector from './CategorySelector';

export default function MediaUploadSection({ onUploadComplete }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const fileInputRef = useRef(null);
  
  const { uploadMediaWithCategory, progress, status, isUploading, currentFile } = useMediaUploadWithCategory();
  const { categories, initAndFetch } = usePortfolioCategories();

  useEffect(() => {
    initAndFetch();
  }, [initAndFetch]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setIsDragging(true);
    else if (e.type === 'dragleave') setIsDragging(false);
  }, []);

  const processFiles = async (files) => {
    if (files.length === 0) return;
    if (!selectedCategoryId) return;
    
    const categoryName = categories.find(c => c.id === selectedCategoryId)?.name;
    
    // Process files sequentially for stability
    for (const file of files) {
      await uploadMediaWithCategory(file, selectedCategoryId, categoryName);
    }
    
    if (onUploadComplete) onUploadComplete();
  };

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isUploading || !selectedCategoryId) return;
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    await processFiles(droppedFiles);
  }, [isUploading, selectedCategoryId, categories]);

  const handleFileInput = async (e) => {
    if (isUploading || !selectedCategoryId) return;
    const selectedFiles = Array.from(e.target.files);
    await processFiles(selectedFiles);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="mb-8 space-y-6">
      <div className="bg-card border border-border p-5 rounded-xl shadow-sm space-y-4">
        <div>
          <label className="text-base font-semibold block mb-2">1. Select Target Portfolio (Required)</label>
          <p className="text-sm text-muted-foreground mb-4">Choose which portfolio this media belongs to before uploading.</p>
          <CategorySelector 
            categories={categories} 
            selectedCategoryId={selectedCategoryId} 
            onSelect={setSelectedCategoryId} 
          />
        </div>
      </div>

      <div 
        className={`relative border-2 border-dashed rounded-xl p-10 text-center transition-colors ${
          isDragging ? 'border-primary bg-primary/10' : 'border-border bg-card'
        } ${(!selectedCategoryId || isUploading) ? 'opacity-50 bg-muted/50 cursor-not-allowed' : 'cursor-pointer hover:bg-muted/30'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => selectedCategoryId && !isUploading && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          accept="image/*,video/*" 
          multiple
          className="hidden"
          onChange={handleFileInput}
          disabled={!selectedCategoryId || isUploading}
        />
        <UploadCloud className={`w-12 h-12 mx-auto mb-4 transition-colors ${isDragging ? 'text-primary' : 'text-muted-foreground'}`} />
        <h3 className="text-xl font-semibold text-foreground mb-2">
          {!selectedCategoryId ? 'Select a category first' : 'Drag & Drop Media'}
        </h3>
        <p className="text-sm text-muted-foreground">
          {selectedCategoryId && 'or click to browse from your computer (Multiple files supported)'}
        </p>
        <p className="text-xs text-muted-foreground mt-3">Supports JPG, PNG, WebP, MP4</p>
      </div>

      <MediaUploadProgress 
        file={currentFile} 
        progress={progress} 
        status={status} 
      />
    </div>
  );
}
