
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';

export default function FormFieldEditorModal({ isOpen, onClose, onSave, initialData }) {
  const [formData, setFormData] = useState({
    name: '', type: 'text', is_required: false, help_text: '', options: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        options: Array.isArray(initialData.options) ? initialData.options.join('\n') : (initialData.options || '')
      });
    } else {
      setFormData({ name: '', type: 'text', is_required: false, help_text: '', options: '' });
    }
  }, [initialData, isOpen]);

  const handleSave = () => {
    const dataToSave = {
      ...formData,
      options: formData.type === 'dropdown' || formData.type === 'checkbox' ? formData.options.split('\n').filter(o => o.trim()) : null
    };
    onSave(dataToSave);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px] bg-card text-card-foreground">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Field' : 'Add New Field'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Field Name</Label>
            <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Budget" disabled={initialData?.is_default} />
          </div>
          
          <div className="space-y-2">
            <Label>Field Type</Label>
            <Select value={formData.type} onValueChange={(val) => setFormData({ ...formData, type: val })} disabled={initialData?.is_default}>
              <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="text">Short Text</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="date">Date Picker</SelectItem>
                <SelectItem value="textarea">Long Text</SelectItem>
                <SelectItem value="dropdown">Dropdown</SelectItem>
                <SelectItem value="checkbox">Checkboxes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(formData.type === 'dropdown' || formData.type === 'checkbox') && (
            <div className="space-y-2">
              <Label>Options (One per line)</Label>
              <Textarea value={formData.options} onChange={(e) => setFormData({ ...formData, options: e.target.value })} rows={4} placeholder="Option 1&#10;Option 2" />
            </div>
          )}

          <div className="space-y-2">
            <Label>Help Text</Label>
            <Input value={formData.help_text || ''} onChange={(e) => setFormData({ ...formData, help_text: e.target.value })} placeholder="Optional instructions for user" />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <Checkbox id="req" checked={formData.is_required} onCheckedChange={(c) => setFormData({ ...formData, is_required: c })} />
            <Label htmlFor="req">Required Field</Label>
          </div>
        </div>
        
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={!formData.name}>Save Field</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
