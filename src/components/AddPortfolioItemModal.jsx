import React, { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function AddPortfolioItemModal({ isOpen, onClose, onSuccess }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast({ title: 'Error', description: 'A media file is required', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('portfolio-items')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('portfolio-items')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase.from('portfolio_projects').insert([{
        title: title || null,
        description: description || null,
        category,
        featured_image_url: publicUrl,
        is_published: true,
        created_at: new Date().toISOString()
      }]);

      if (dbError) throw dbError;

      toast({ title: 'Success', description: 'Portfolio item added successfully' });
      setTitle('');
      setDescription('');
      setCategory('');
      setFile(null);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding item:', error);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-card text-foreground">
        <DialogHeader>
          <DialogTitle>Add Portfolio Item</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title (Optional)</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="text-foreground" placeholder="Leave blank if not needed" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category (Optional)</label>
            <Input value={category} onChange={(e) => setCategory(e.target.value)} className="text-foreground" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description (Optional)</label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="text-foreground" placeholder="Leave blank if not needed" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Media File *</label>
            <Input type="file" onChange={(e) => setFile(e.target.files[0])} accept="image/*,video/*" required className="text-foreground" />
          </div>
          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Add Item'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}