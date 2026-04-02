
import React, { useState, useEffect, useMemo } from 'react';
import { useMediaLibrary } from '@/hooks/useMediaLibrary';
import { usePortfolioCategories } from '@/hooks/usePortfolioCategories';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { FolderSymlink, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

export default function MediaManagementPanel() {
  const { media, loading: mediaLoading, fetchMedia } = useMediaLibrary();
  const { categories, initAndFetch: initCategories } = usePortfolioCategories();
  
  const [selectedIds, setSelectedIds] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [isApplying, setIsApplying] = useState(false);
  const [targetCategory, setTargetCategory] = useState('');

  useEffect(() => {
    fetchMedia();
    initCategories();
  }, [fetchMedia, initCategories]);

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selectedIds.length === filteredMedia.length) setSelectedIds([]);
    else setSelectedIds(filteredMedia.map(m => m.id));
  };

  const filteredMedia = useMemo(() => {
    if (filterCategory === 'all') return media;
    return media.filter(m => m.tags?.includes(filterCategory));
  }, [media, filterCategory]);

  const handleBulkReassign = async () => {
    if (!targetCategory || selectedIds.length === 0) return;
    setIsApplying(true);
    
    try {
      const categoryObj = categories.find(c => c.id === targetCategory);
      if (!categoryObj) throw new Error("Category not found");

      // First update the media tags to reflect the new category visually
      const updates = selectedIds.map(id => {
        const item = media.find(m => m.id === id);
        const tags = item.tags || [];
        const newTags = Array.from(new Set([...tags.filter(t => !categories.map(c => c.name).includes(t)), categoryObj.name]));
        return supabase.from('media').update({ tags: newTags }).eq('id', id);
      });
      await Promise.all(updates);

      // Now insert/update into portfolio_media to link to the new portfolio
      const selectedMediaItems = media.filter(m => selectedIds.includes(m.id));
      const portfolioLinks = selectedMediaItems.map(item => ({
        portfolio_id: categoryObj.id,
        media_url: item.publicUrl,
        media_type: item.file_type?.startsWith('video/') ? 'video' : 'image',
        title: item.title || item.file_name,
        category_tag: categoryObj.name,
        display_order: 0
      }));

      await supabase.from('portfolio_media').insert(portfolioLinks);

      toast({ title: "Success", description: `Reassigned ${selectedIds.length} items to ${categoryObj.name}` });
      setSelectedIds([]);
      setTargetCategory('');
      fetchMedia();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsApplying(false);
    }
  };

  if (mediaLoading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading library...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4 bg-card p-4 rounded-xl border border-border sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4 flex-wrap">
          <Button variant="outline" size="sm" onClick={selectAll}>
            {selectedIds.length === filteredMedia.length && filteredMedia.length > 0 ? 'Deselect All' : 'Select All'}
          </Button>
          <span className="text-sm font-medium text-muted-foreground">
            {selectedIds.length} selected
          </span>
          
          <select 
            className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            value={filterCategory}
            onChange={(e) => { setFilterCategory(e.target.value); setSelectedIds([]); }}
          >
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto items-center">
          <select 
            className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            value={targetCategory}
            onChange={(e) => setTargetCategory(e.target.value)}
            disabled={selectedIds.length === 0 || isApplying}
          >
            <option value="">Move to Portfolio...</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Button 
            onClick={handleBulkReassign} 
            disabled={selectedIds.length === 0 || !targetCategory || isApplying}
          >
            {isApplying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FolderSymlink className="w-4 h-4 mr-2" />}
            Move
          </Button>
        </div>
      </div>

      {filteredMedia.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
          No media found for the selected category.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredMedia.map((item) => {
            const assignedCat = categories.find(c => item.tags?.includes(c.name));
            return (
              <div 
                key={item.id} 
                className={`relative rounded-lg border-2 overflow-hidden cursor-pointer transition-all ${selectedIds.includes(item.id) ? 'border-primary shadow-md scale-[0.98]' : 'border-border'}`}
                onClick={() => toggleSelect(item.id)}
              >
                <div className="absolute top-2 left-2 z-10 bg-black/20 rounded-sm">
                  <Checkbox 
                    checked={selectedIds.includes(item.id)} 
                    onCheckedChange={() => toggleSelect(item.id)} 
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
                
                {assignedCat && (
                  <div className="absolute top-2 right-2 z-10 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded backdrop-blur-md font-medium">
                    {assignedCat.name}
                  </div>
                )}
                
                <div className="aspect-square bg-muted">
                  {item.publicUrl && (
                    item.file_type?.startsWith('video/') ? (
                      <video src={item.publicUrl} className="w-full h-full object-cover" />
                    ) : (
                      <img src={item.publicUrl} alt={item.title} className="w-full h-full object-cover" />
                    )
                  )}
                </div>
                
                <div className="p-2 bg-card text-xs">
                  <p className="truncate font-medium">{item.title || item.file_name}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
