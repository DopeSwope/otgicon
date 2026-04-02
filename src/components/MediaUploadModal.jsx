
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, UploadCloud } from 'lucide-react';

export default function MediaUploadModal({ isOpen, onClose, onUpload }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    
    const isVideo = selected.type.startsWith('video/');
    const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    
    if (selected.size > maxSize) {
      toast({ title: 'File too large', description: `Max size is ${isVideo ? '100MB' : '10MB'}.`, variant: 'destructive' });
      return;
    }
    setFile(selected);
    if (!title) setTitle(selected.name.split('.')[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setIsUploading(true);
    await onUpload(file, { title, description });
    setIsUploading(false);
    setFile(null);
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isUploading && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Media</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Select File (Images/Videos)</Label>
            <Input type="file" accept="image/*,video/*" onChange={handleFileChange} required disabled={isUploading} />
          </div>
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required disabled={isUploading} />
          </div>
          <div className="space-y-2">
            <Label>Description (Optional)</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} disabled={isUploading} />
          </div>
          
          <div className="flex justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isUploading} className="mr-2">Cancel</Button>
            <Button type="submit" disabled={!file || isUploading}>
              {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UploadCloud className="w-4 h-4 mr-2" />}
              Upload
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
