
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';

export default function CaseStudyFormModal({ isOpen, onClose, initialData, onSuccess, projects }) {
  const [formData, setFormData] = useState({ 
    title: '', project_id: '', challenge: '', solution: '', results: '', 
    slug: '', is_published: false 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        project_id: initialData.project_id || '',
        challenge: initialData.challenge || '',
        solution: initialData.solution || '',
        results: initialData.results || '',
        slug: initialData.slug || '',
        is_published: initialData.is_published || false
      });
    } else {
      setFormData({ title: '', project_id: '', challenge: '', solution: '', results: '', slug: '', is_published: false });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (initialData?.id) {
        const { error } = await supabase.from('case_studies').update(formData).eq('id', initialData.id);
        if (error) throw error;
        toast({ title: 'Success', description: 'Case study updated.' });
      } else {
        const { error } = await supabase.from('case_studies').insert([formData]);
        if (error) throw error;
        toast({ title: 'Success', description: 'Case study created.' });
      }
      onSuccess();
      onClose();
    } catch (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Case Study' : 'Create Case Study'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')})} required />
          </div>
          <div className="space-y-2">
            <Label>Slug</Label>
            <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} required />
          </div>
          <div className="space-y-2">
            <Label>Project</Label>
            <select 
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
              value={formData.project_id} 
              onChange={e => setFormData({...formData, project_id: e.target.value})}
            >
              <option value="">Select Project...</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Challenge</Label>
            <Textarea value={formData.challenge} onChange={e => setFormData({...formData, challenge: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Solution</Label>
            <Textarea value={formData.solution} onChange={e => setFormData({...formData, solution: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Results</Label>
            <Textarea value={formData.results} onChange={e => setFormData({...formData, results: e.target.value})} />
          </div>
          <div className="flex items-center space-x-2 pt-2">
            <Switch checked={formData.is_published} onCheckedChange={c => setFormData({...formData, is_published: c})} />
            <Label>Published</Label>
          </div>
          <div className="flex justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="mr-2">Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
