
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { File, AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MediaUploadProgress({ file, progress, status, onCancel }) {
  if (!file && status === 'idle') return null;

  return (
    <AnimatePresence>
      {(file || status !== 'idle') && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }} 
          exit={{ opacity: 0, scale: 0.95 }}
          className="mt-4 bg-card border border-border p-4 rounded-xl shadow-sm"
        >
          <div className="flex items-center">
            <File className="w-6 h-6 text-muted-foreground mr-4 shrink-0" />
            
            <div className="flex-1 min-w-0 mr-4">
              <div className="flex justify-between items-center mb-1">
                <p className="text-sm font-medium text-foreground truncate">{file || 'Uploading...'}</p>
                <span className="text-xs font-semibold text-muted-foreground">{progress}%</span>
              </div>
              
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden relative">
                <motion.div 
                  className={`absolute top-0 left-0 h-full rounded-full ${status === 'error' ? 'bg-destructive' : 'bg-primary'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "linear" }}
                />
              </div>
              
              {status === 'uploading' && (
                <p className="text-[10px] text-muted-foreground mt-1">Uploading file...</p>
              )}
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {status === 'success' ? (
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              ) : status === 'error' ? (
                <AlertCircle className="w-6 h-6 text-destructive" />
              ) : (
                <>
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  {onCancel && (
                    <Button variant="ghost" size="icon" className="w-6 h-6" onClick={onCancel}>
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
