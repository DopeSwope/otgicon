
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Trash2, Save, Loader2 } from 'lucide-react';

export default function MediaDetailModal({ media, isOpen, onClose, onUpdate, onDelete }) {
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    if (media) {
      setFormData({
        title: media.title || '',
        description: media.description || '',
        tags: media.tags ? media.tags.join(', ') : ''
      });
      setShowConfirmDelete(false);
    }
  }, [media]);

  if (!media) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(t => t);
    await onUpdate(media.id, {
      title: formData.title,
      description: formData.description,
      tags: tagsArray.length > 0 ? tagsArray : null
    });
    setIsSaving(false);
  };

  const handleDeleteConfirm = async () => {
    await onDelete(media.id, media.file_path);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[800px] flex flex-col md:flex-row p-0 overflow-hidden bg-background">
        
        {/* Left Side: Preview */}
        <div className="flex-1 bg-muted/30 flex items-center justify-center p-6 border-r border-border relative min-h-[300px]">
          <img src={media.url} alt={media.title || 'Media preview'} className="max-w-full max-h-[60vh] object-contain rounded-md shadow-sm" />
        </div>

        {/* Right Side: Metadata */}
        <div className="w-full md:w-[350px] flex flex-col h-full bg-card max-h-[80vh]">
          <DialogHeader className="px-6 py-4 border-b border-border shrink-0">
            <DialogTitle className="truncate" title={media.file_name}>{formData.title || media.file_name}</DialogTitle>
            <p className="text-xs text-muted-foreground mt-1">{(media.file_size / 1024 / 1024).toFixed(2)} MB • {new Date(media.created_at).toLocaleDateString()}</p>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={formData.title} onChange={(e) => handleChange('title', e.target.value)} />
            </div>
            
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={formData.description} onChange={(e) => handleChange('description', e.target.value)} placeholder="Enter a description" />
            </div>

            <div className="space-y-2">
              <Label>Tags (comma separated)</Label>
              <Input value={formData.tags} onChange={(e) => handleChange('tags', e.target.value)} placeholder="e.g. nature, portrait" />
            </div>
          </div>

          <div className="px-6 py-4 border-t border-border shrink-0 flex flex-col gap-2 bg-muted/10">
            {showConfirmDelete ? (
              <div className="space-y-2 p-2 border border-destructive/50 rounded-md bg-destructive/10">
                <p className="text-sm font-medium text-destructive">Are you sure?</p>
                <div className="flex gap-2">
                  <Button variant="destructive" size="sm" className="flex-1" onClick={handleDeleteConfirm}>Yes, Delete</Button>
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => setShowConfirmDelete(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="flex justify-between w-full">
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setShowConfirmDelete(true)}>
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
                <Button size="sm" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />} 
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        </div>

      </DialogContent>
    </Dialog>
  );
}
