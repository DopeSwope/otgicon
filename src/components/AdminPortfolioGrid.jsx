
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import PortfolioItemCard from './PortfolioItemCard';
import { RefreshCw, Youtube, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export default function AdminPortfolioGrid({ onEdit, onDelete, refreshTrigger }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [refreshTrigger]);

  const handleDeleteYouTube = async (id) => {
    if (!window.confirm('Are you sure you want to delete this YouTube video?')) return;
    try {
      const { error } = await supabase.from('portfolio_projects').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Deleted successfully' });
      fetchItems();
    } catch (error) {
      toast({ title: 'Delete failed', description: error.message, variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="h-64 bg-card border border-border rounded-xl animate-pulse"></div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12 bg-card border border-border rounded-xl">
        <p className="text-foreground/50 mb-4">No portfolio items found.</p>
        <Button variant="outline" onClick={fetchItems} className="gap-2">
          <RefreshCw size={16} /> Refresh
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={fetchItems} className="gap-2 text-foreground/60 hover:text-foreground">
          <RefreshCw size={14} /> Refresh Grid
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => {
          if (item.media_type === 'youtube') {
            const thumbUrl = item.youtube_thumbnail_url || item.featured_image_url;
            const title = item.youtube_title || item.title || 'YouTube Video';
            return (
              <div key={item.id} className="relative group bg-card border border-border rounded-xl overflow-hidden flex flex-col hover:border-primary/50 transition-colors">
                <div className="aspect-video relative bg-black flex items-center justify-center overflow-hidden">
                  <img src={thumbUrl} alt="YouTube thumbnail" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute top-2 left-2 bg-black/70 text-white/90 text-[10px] px-2 py-1 rounded flex items-center gap-1 backdrop-blur-sm">
                    <Youtube size={12} className="text-red-500" />
                    {item.video_id}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-12 h-8 bg-red-600 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                      <div className="w-0 h-0 border-t-[5px] border-t-transparent border-l-[8px] border-l-white border-b-[5px] border-b-transparent ml-1"></div>
                    </div>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h4 className="font-bold text-sm truncate mb-1" title={title}>{title}</h4>
                  <div className="flex gap-2 mt-auto pt-4 border-t border-border">
                    <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => onEdit && onEdit(item)}>
                      <Edit2 size={14} className="mr-1" /> Edit
                    </Button>
                    <Button variant="destructive" size="sm" className="flex-1 text-xs" onClick={() => {
                      if (onDelete) onDelete(item);
                      else handleDeleteYouTube(item.id);
                    }}>
                      <Trash2 size={14} className="mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              </div>
            );
          }
          return (
            <PortfolioItemCard 
              key={item.id} 
              item={item} 
              onEdit={onEdit} 
              onDelete={onDelete} 
            />
          );
        })}
      </div>
    </div>
  );
}
