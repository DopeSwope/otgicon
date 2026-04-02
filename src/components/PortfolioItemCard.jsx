import React from 'react';
import { motion } from 'framer-motion';
import { Edit2, Trash2, Image as ImageIcon, Video, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PortfolioItemCard({ item, onEdit, onDelete }) {
  const isVideo = item.media_type === 'video';
  const mediaUrl = item.featured_image_url || item.media_url;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden shadow-lg group relative flex flex-col h-full"
    >
      <div className="relative aspect-video bg-muted overflow-hidden">
        {isVideo ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Video className="text-white/50" size={48} />
            <video src={mediaUrl} className="absolute inset-0 w-full h-full object-cover opacity-50" />
          </div>
        ) : (
          <img src={mediaUrl} alt={item.title} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" />
        )}
        
        <div className="absolute top-2 left-2 flex gap-2">
          <div className="bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
            {isVideo ? <Video size={12} /> : <ImageIcon size={12} />}
            <span className="capitalize">{item.media_type || 'image'}</span>
          </div>
          <div className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1 backdrop-blur-sm ${item.is_published ? 'bg-green-500/80 text-white' : 'bg-yellow-500/80 text-white'}`}>
            {item.is_published ? <Eye size={12} /> : <EyeOff size={12} />}
            <span>{item.is_published ? 'Published' : 'Hidden'}</span>
          </div>
        </div>

        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button size="icon" variant="secondary" className="h-8 w-8 bg-black/50 hover:bg-black/80 text-white border-none" onClick={() => onEdit(item)}>
            <Edit2 size={14} />
          </Button>
          <Button size="icon" variant="destructive" className="h-8 w-8 bg-red-500/80 hover:bg-red-600 border-none" onClick={() => onDelete(item)}>
            <Trash2 size={14} />
          </Button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-lg mb-1 truncate text-foreground">{item.title || 'Untitled'}</h3>
        <p className="text-sm text-foreground/60 line-clamp-2 mb-3 flex-1">{item.description || 'No description provided.'}</p>
        
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-auto">
            {item.tags.map((tag, i) => (
              <span key={i} className="text-[10px] uppercase tracking-wider font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}