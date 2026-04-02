
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Plus, Trash2, Edit2, Loader2, Image as ImageIcon } from 'lucide-react';

export default function PortfolioManagementPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    const { data } = await supabase.from('portfolio_projects').select('*').order('created_at', { ascending: false });
    if (data) setItems(data);
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this item?')) {
      await supabase.from('portfolio_projects').delete().eq('id', id);
      fetchItems();
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-playfair font-bold text-foreground">Portfolio Items</h2>
        <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors">
          <Plus size={18} /> Add Media
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item) => (
          <div key={item.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm group">
            <div className="aspect-video bg-muted relative flex items-center justify-center">
              {item.featured_image_url ? (
                <img src={item.featured_image_url} alt={item.title} className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="text-muted-foreground opacity-50" size={32} />
              )}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-sm transition-colors">
                  <Edit2 size={18} />
                </button>
                <button onClick={() => handleDelete(item.id)} className="p-2 bg-destructive/80 hover:bg-destructive rounded-full text-white backdrop-blur-sm transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-foreground truncate">{item.title || 'Untitled'}</h3>
              <p className="text-sm text-foreground/60">{item.category || 'Uncategorized'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
