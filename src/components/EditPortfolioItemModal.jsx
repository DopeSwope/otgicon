
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { X, Loader2, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export default function EditPortfolioItemModal({ item, isOpen, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
    is_published: false,
    youtube_url: ''
  });

  useEffect(() => {
    if (item) {
      setFormData({
        title: item.youtube_title || item.title || '',
        description: item.youtube_description || item.description || '',
        tags: item.tags ? item.tags.join(', ') : '',
        is_published: item.is_published || false,
        youtube_url: item.youtube_url || ''
      });
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(t => t);
      
      const updates = {
        title: formData.title || null,
        description: formData.description || null,
        tags: tagsArray,
        is_published: formData.is_published,
        updated_at: new Date().toISOString()
      };

      if (item.media_type === 'youtube') {
        updates.youtube_title = formData.title;
        updates.youtube_description = formData.description;
        // Not updating URL here to keep it simple, but could if needed
      }
      
      const { error } = await supabase
        .from('portfolio_projects')
        .update(updates)
        .eq('id', item.id);

      if (error) throw error;
      
      toast({ title: 'Success', description: 'Portfolio item updated.' });
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Update error:', error);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const isYouTube = item.media_type === 'youtube';
  const mediaUrl = isYouTube ? (item.youtube_thumbnail_url || item.featured_image_url) : (item.featured_image_url || item.media_url);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-border">
          <h2 className="text-xl font-bold flex items-center gap-2">
            {isYouTube && <Youtube className="text-red-500" size={20} />}
            Edit Portfolio Item
          </h2>
          <button onClick={onClose} className="text-foreground/50 hover:text-foreground"><X size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-full sm:w-1/3 shrink-0">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden border border-border relative flex items-center justify-center">
                {item.media_type === 'video' ? (
                  <video src={mediaUrl} className="w-full h-full object-cover" />
                ) : (
                  <img src={mediaUrl} alt="Preview" className="w-full h-full object-cover" />
                )}
                {isYouTube && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <div className="w-12 h-8 bg-red-600 rounded-xl flex items-center justify-center shadow-lg">
                      <div className="w-0 h-0 border-t-[5px] border-t-transparent border-l-[8px] border-l-white border-b-[5px] border-b-transparent ml-1"></div>
                    </div>
                  </div>
                )}
              </div>
              {isYouTube && (
                <div className="mt-3 text-xs text-muted-foreground break-all bg-muted p-2 rounded border border-border">
                  {formData.youtube_url}
                </div>
              )}
            </div>
            
            <div className="w-full sm:w-2/3 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input 
                  type="text" 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholder="Enter title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                <textarea 
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground resize-none"
                  placeholder="Leave blank if not needed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Tags (comma separated)</label>
                <input 
                  type="text" 
                  value={formData.tags}
                  onChange={e => setFormData({...formData, tags: e.target.value})}
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-foreground"
                  placeholder="e.g. branding, ui/ux, web design"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="published-toggle"
                  checked={formData.is_published}
                  onChange={e => setFormData({...formData, is_published: e.target.checked})}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary bg-input"
                />
                <label htmlFor="published-toggle" className="text-sm font-medium">Published (visible on main site)</label>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading} className="w-32">
              {loading ? <Loader2 size={16} className="animate-spin" /> : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
