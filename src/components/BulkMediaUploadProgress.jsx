import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Loader2, AlertTriangle, RefreshCw } from 'lucide-react';

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function BulkMediaUploadProgress({ files, progressState, onDone, onRetry }) {
  const fileArray = files.filter(f => !f.error); // Only show valid files
  const total = fileArray.length;
  
  const completed = fileArray.filter(f => progressState[f.id]?.status === 'success').length;
  const failed = fileArray.filter(f => progressState[f.id]?.status === 'error').length;
  const inProgress = fileArray.filter(f => progressState[f.id]?.status === 'uploading').length;
  
  const isDone = completed + failed === total && total > 0;
  const overallProgress = total > 0 ? Math.round(((completed + failed) / total) * 100) : 0;

  return (
    <div className="flex flex-col h-full max-h-[70vh]">
      <div className="mb-6">
        <div className="flex justify-between items-end mb-2">
          <h3 className="text-lg font-bold text-foreground">Uploading Media Files</h3>
          <span className="text-sm font-medium text-muted-foreground">
            {completed + failed} of {total} files processed
          </span>
        </div>
        <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${overallProgress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto border border-border rounded-lg bg-card/50 p-2 space-y-2">
        {fileArray.map((fileObj) => {
          const state = progressState[fileObj.id] || { status: 'pending', progress: 0 };
          
          return (
            <div key={fileObj.id} className="bg-background border border-border rounded-lg p-3 flex items-center gap-4">
              <div className="w-10 h-10 rounded overflow-hidden bg-secondary shrink-0 relative flex items-center justify-center">
                {fileObj.type === 'video' ? (
                  <span className="text-xs font-bold text-muted-foreground uppercase">VID</span>
                ) : (
                  <img src={fileObj.preview} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between mb-1">
                  <p className="text-sm font-medium truncate pr-4">{fileObj.file.name}</p>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{formatBytes(fileObj.file.size)}</span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <motion.div 
                      className={`h-full ${state.status === 'error' ? 'bg-destructive' : state.status === 'success' ? 'bg-green-500' : 'bg-primary'}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${state.progress}%` }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>
                  <span className="text-[10px] w-8 text-right font-medium text-muted-foreground">
                    {state.progress}%
                  </span>
                </div>
                
                {state.error && (
                  <p className="text-xs text-destructive mt-1 truncate">{state.error}</p>
                )}
              </div>

              <div className="shrink-0 w-8 flex justify-center">
                {state.status === 'success' && <CheckCircle2 className="text-green-500" size={20} />}
                {state.status === 'error' && (
                  <button onClick={() => onRetry(fileObj)} className="text-destructive hover:text-destructive/80 transition-colors" title="Retry">
                    <RefreshCw size={18} />
                  </button>
                )}
                {state.status === 'uploading' && <Loader2 className="text-primary animate-spin" size={20} />}
                {state.status === 'pending' && <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between items-center mt-6 pt-4 border-t border-border">
        <div className="text-sm">
          {isDone ? (
            <span className="font-medium text-green-500 flex items-center gap-2">
              <CheckCircle2 size={18} /> Upload complete!
            </span>
          ) : (
            <span className="text-muted-foreground flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Upload in progress...
            </span>
          )}
        </div>
        
        <button 
          onClick={onDone}
          disabled={!isDone}
          className="px-6 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {isDone ? 'Close & Refresh' : 'Please Wait...'}
        </button>
      </div>
    </div>
  );
}