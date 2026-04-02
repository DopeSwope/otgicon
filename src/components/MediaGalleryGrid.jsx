import React from 'react';
import { Pencil, Trash2, Video, Image as ImageIcon, Loader2 } from 'lucide-react';

export default function MediaGalleryGrid({ items, isLoading, onEdit, onDelete }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-card border border-border rounded-xl h-48 animate-pulse flex items-center justify-center">
            <Loader2 className="animate-spin text-muted-foreground" size={24} />
          </div>
        ))}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="border-2 border-dashed border-border rounded-xl p-12 text-center text-foreground/50">
        <ImageIcon size={48} className="mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-bold text-foreground">No Media Found</h3>
        <p>Upload some files to see them here.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <div key={item.id} className="group relative bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
          <div className="aspect-video bg-muted relative overflow-hidden">
            {item.file_type === 'video' ? (
              <video src={item.file_url} className="w-full h-full object-cover" />
            ) : (
              <img src={item.file_url} alt={item.title || 'Media item'} className="w-full h-full object-cover" />
            )}
            
            <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm p-1.5 rounded-md text-foreground">
              {item.file_type === 'video' ? <Video size={14} /> : <ImageIcon size={14} />}
            </div>
            
            {/* Hover Actions */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button 
                onClick={() => onEdit(item)}
                className="p-2 bg-white/20 hover:bg-primary text-white rounded-full transition-colors backdrop-blur-sm"
              >
                <Pencil size={18} />
              </button>
              <button 
                onClick={() => onDelete(item)}
                className="p-2 bg-white/20 hover:bg-destructive text-white rounded-full transition-colors backdrop-blur-sm"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
          
          <div className="p-3">
            <h4 className="font-semibold text-sm truncate" title={item.title}>{item.title || 'Untitled'}</h4>
            <div className="flex justify-between items-center mt-1 text-xs text-foreground/50">
              <span className="capitalize px-1.5 py-0.5 bg-muted rounded-sm">{item.file_type}</span>
              <span>{new Date(item.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}