import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Save, Globe, EyeOff, Image as ImageIcon } from 'lucide-react';

export default function PortfolioPublishingPanel({ project, onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    featured_image_url: '',
    category: 'Commercial Video',
    is_featured: false,
    is_published: false
  });
  const [loading, setLoading] = useState(false);
  const [existingRecord, setExistingRecord] = useState(null);
  const { toast } = useToast();

  const categories = [
    'Commercial Video', 'Brand Photography', 'Real Estate', 'Drone Footage', 'Promotional Content'
  ];

  useEffect(() => {
    if (project) {
      fetchPortfolioRecord();
    }
  }, [project]);

  const fetchPortfolioRecord = async () => {
    const { data } = await supabase
      .from('portfolio_projects')
      .select('*')
      .eq('project_id', project.id)
      .single();

    if (data) {
      setExistingRecord(data);
      setFormData({
        title: data.title,
        description: data.description || '',
        featured_image_url: data.featured_image_url || '',
        category: data.category || 'Commercial Video',
        is_featured: data.is_featured,
        is_published: data.is_published
      });
    } else {
      setFormData(prev => ({ ...prev, title: project.title }));
    }
  };

  const handleSave = async (publish = false) => {
    setLoading(true);
    try {
      const payload = {
        project_id: project.id,
        ...formData,
        is_published: publish,
        published_at: publish ? new Date().toISOString() : null,
      };

      let error;
      if (existingRecord) {
        const { error: updateError } = await supabase
          .from('portfolio_projects')
          .update(payload)
          .eq('id', existingRecord.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('portfolio_projects')
          .insert([payload]);
        error = insertError;
      }

      if (error) throw error;
      
      toast({ title: `Portfolio entry ${publish ? 'published' : 'saved'} successfully.` });
      fetchPortfolioRecord();
      if (!publish && onClose) onClose();
    } catch (error) {
      toast({ title: "Error saving portfolio entry", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (!project) return null;

  return (
    <div className="admin-card space-y-6">
      <div className="flex justify-between items-center border-b border-border pb-4">
        <h3 className="text-xl font-bold">Publish to Portfolio: {project.title}</h3>
        {existingRecord?.is_published && (
          <span className="px-3 py-1 bg-green-500/20 text-green-500 text-xs font-bold uppercase rounded-full tracking-wider">Published</span>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-foreground/70 mb-1">Display Title</label>
          <input 
            type="text" 
            className="admin-input" 
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm text-foreground/70 mb-1">Description Preview</label>
          <textarea 
            className="admin-input min-h-[100px]" 
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm text-foreground/70 mb-1">Featured Image URL</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40" size={16} />
              <input 
                type="text" 
                className="admin-input pl-10" 
                placeholder="https://... (Make sure to use a public bucket URL)"
                value={formData.featured_image_url}
                onChange={(e) => setFormData({...formData, featured_image_url: e.target.value})}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-foreground/70 mb-1">Category</label>
            <select 
              className="admin-input"
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.is_featured}
                onChange={(e) => setFormData({...formData, is_featured: e.target.checked})}
                className="w-5 h-5 rounded border-border bg-input text-primary focus:ring-primary"
              />
              <span className="text-sm font-medium">Feature on Homepage</span>
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-border">
        {existingRecord?.is_published && (
          <button 
            onClick={() => handleSave(false)} 
            disabled={loading}
            className="admin-btn-secondary text-destructive border-destructive/20 hover:bg-destructive/10"
          >
            <EyeOff size={16} /> Unpublish
          </button>
        )}
        <button onClick={() => handleSave(formData.is_published)} disabled={loading} className="admin-btn-secondary">
          <Save size={16} /> Save Draft
        </button>
        <button 
          onClick={() => handleSave(true)} 
          disabled={loading || project.status === 'Draft'} 
          className="admin-btn-primary"
        >
          <Globe size={16} /> {existingRecord?.is_published ? 'Update Live' : 'Publish to Portfolio'}
        </button>
      </div>
    </div>
  );
}