import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Image as ImageIcon, Video, File } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/hooks/use-toast';

export default function AdminPortfolioCard({ project, onEdit, onDelete }) {
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  const fileType = (project.file_type || 'image').toLowerCase();
  const isVideo = fileType === 'video' || project.media_type === 'video';
  const mediaUrl = project.featured_image_url || 'https://images.unsplash.com/photo-1686421868847-e235f8709d8a?auto=format&fit=crop&q=80&w=800';

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this portfolio item?')) return;
    
    if (!supabase) {
      toast({ title: 'Error', description: 'Database client not initialized.', variant: 'destructive' });
      return;
    }

    try {
      console.log(`[AdminPortfolioCard] Deleting item ${project.id}...`);
      const { error, status, statusText } = await supabase.from('portfolio_projects').delete().eq('id', project.id);
      
      if (error) {
        console.error('[AdminPortfolioCard] Delete error:', { error, status, statusText });
        throw new Error(error.message || 'Failed to delete item.');
      }
      
      toast({ title: 'Success', description: 'Item deleted successfully.' });
      if (onDelete) onDelete();
    } catch (err) {
      console.error('[AdminPortfolioCard] Unexpected delete error:', err);
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    if (onEdit) onEdit(project);
    else toast({ title: 'Not Implemented', description: 'Edit functionality coming soon.' });
  };

  const renderIcon = () => {
    if (isVideo) return <Video size={14} />;
    if (fileType === 'image' || fileType === 'photo' || project.media_type === 'photo') return <ImageIcon size={14} />;
    return <File size={14} />;
  };

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      className="group relative rounded-xl overflow-hidden cursor-pointer cinematic-shadow aspect-[4/5] bg-card border border-border"
    >
      {isVideo ? (
        <video 
          src={mediaUrl} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          muted
          loop
          playsInline
          onMouseEnter={(e) => e.target.play()}
          onMouseLeave={(e) => {
            e.target.pause();
            e.target.currentTime = 0;
          }}
        />
      ) : (
        <img 
          src={mediaUrl} 
          alt={project.title || 'Untitled Portfolio Item'} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1686421868847-e235f8709d8a?auto=format&fit=crop&q=80&w=800'; }}
        />
      )}
      
      <div className="absolute inset-0 gradient-overlay opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="bg-black/60 backdrop-blur-sm text-white px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5">
          {renderIcon()}
          <span className="capitalize">{project.media_type || fileType}</span>
        </div>
        
        {isAdmin && (
          <div className="flex gap-2">
            <Button size="icon" variant="secondary" className="h-8 w-8 bg-white/20 hover:bg-white/40 text-white border-none backdrop-blur-md" onClick={handleEdit}>
              <Edit size={14} />
            </Button>
            <Button size="icon" variant="destructive" className="h-8 w-8" onClick={handleDelete}>
              <Trash2 size={14} />
            </Button>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 w-full p-6 flex flex-col justify-end transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 z-10 pointer-events-none">
        <span className="text-xs font-bold uppercase tracking-widest text-primary mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
          {project.category || 'Portfolio'}
        </span>
        <h3 className="text-2xl font-bold text-white mb-1">{project.title || 'Untitled'}</h3>
        {project.description && (
          <p className="text-white/70 text-sm line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-200">
            {project.description}
          </p>
        )}
      </div>
    </motion.div>
  );
}