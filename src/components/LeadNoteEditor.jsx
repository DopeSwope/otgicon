
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Save, X } from 'lucide-react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useToast } from '@/components/ui/use-toast';

export default function LeadNoteEditor({ onSave, onCancel, initialValue = '' }) {
  const [content, setContent] = useState(initialValue);
  const { user } = useAdminAuth();
  const { toast } = useToast();

  const handleSave = () => {
    if (!content.trim()) return;
    onSave({
      content,
      author: user?.name || 'Admin',
      timestamp: new Date().toISOString()
    });
    toast({ title: 'Note saved', description: 'Your note has been added.' });
    setContent('');
  };

  return (
    <div className="space-y-3 bg-muted/30 p-4 rounded-lg border border-border">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-muted-foreground">New Note</span>
        <span className="text-xs text-muted-foreground">{new Date().toLocaleDateString()}</span>
      </div>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Type your note here..."
        className="min-h-[100px] resize-y bg-background"
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="w-4 h-4 mr-1" /> Cancel
          </Button>
        )}
        <Button size="sm" onClick={handleSave} disabled={!content.trim()}>
          <Save className="w-4 h-4 mr-1" /> Save Note
        </Button>
      </div>
    </div>
  );
}
