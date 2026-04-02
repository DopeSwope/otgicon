import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Image as ImageIcon, Film, Trash2, AlertCircle, UploadCloud } from 'lucide-react';
import { formatFileSize } from '@/lib/uploadConfig';

export default function BulkMediaUploadPreview({ files, onRemove, onClearAll, onUpload }) {
  const totalSize = files.reduce((acc, curr) => acc + curr.file.size, 0);
  const hasErrors = files.some(f => f.error);
  const validFilesCount = files.filter(f => !f.error).length;

  return (
    <div className="flex flex-col h-full max-h-[70vh]">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h3 className="text-lg font-bold text-foreground">Media Files Preview</h3>
          <p className="text-sm text-muted-foreground">
            {files.length} files selected ({formatFileSize(totalSize)})
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onClearAll}
            className="text-xs bg-secondary text-secondary-foreground px-3 py-1.5 rounded-md hover:bg-secondary/80 flex items-center gap-1"
          >
            <Trash2 size={14} /> Clear All
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto border border-border rounded-lg bg-card/50 p-4">
        <motion.div 
          layout
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          <AnimatePresence>
            {files.map((fileObj) => (
              <motion.div
                key={fileObj.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`relative group bg-background border rounded-lg overflow-hidden flex flex-col ${fileObj.error ? 'border-destructive' : 'border-border'}`}
              >
                <button
                  onClick={() => onRemove(fileObj.id)}
                  className="absolute top-2 right-2 z-10 p-1.5 bg-black/60 hover:bg-destructive text-white rounded-full transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X size={14} />
                </button>

                <div className="aspect-square bg-muted/30 relative flex items-center justify-center">
                  {fileObj.error ? (
                    <div className="text-destructive flex flex-col items-center p-2 text-center h-full justify-center">
                      <AlertCircle size={32} className="mb-2" />
                      <span className="text-[10px] leading-tight break-words max-w-[90%]">{fileObj.error}</span>
                    </div>
                  ) : fileObj.type === 'video' ? (
                    <div className="relative w-full h-full flex items-center justify-center bg-black/10">
                      <Film size={32} className="text-foreground/30 absolute" />
                      <div className="w-10 h-10 bg-primary/80 rounded-full flex items-center justify-center backdrop-blur-sm z-10">
                        <Play size={20} className="text-white ml-1" />
                      </div>
                    </div>
                  ) : (
                    <img 
                      src={fileObj.preview} 
                      alt={fileObj.file.name || 'Preview'}
                      className="w-full h-full object-cover"
                    />
                  )}
                  
                  {!fileObj.error && (
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur-sm flex items-center gap-1">
                      {fileObj.type === 'video' ? <Film size={10} /> : <ImageIcon size={10} />}
                      {formatFileSize(fileObj.file.size)}
                    </div>
                  )}
                </div>

                <div className="p-2 text-xs truncate font-medium text-foreground bg-secondary/20">
                  {fileObj.file.name || 'Untitled'}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
        {hasErrors && (
          <div className="mr-auto flex items-center gap-2 text-destructive text-sm font-medium">
            <AlertCircle size={16} />
            Some files have errors and won't be uploaded
          </div>
        )}
        <button 
          onClick={() => onUpload()}
          disabled={validFilesCount === 0}
          className="px-6 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          <UploadCloud size={18} />
          Upload {validFilesCount} File{validFilesCount !== 1 && 's'}
        </button>
      </div>
    </div>
  );
}