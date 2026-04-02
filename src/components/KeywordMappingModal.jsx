
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function KeywordMappingModal({ isOpen, onClose, onSave, services, initialData }) {
  const [keyword, setKeyword] = useState(initialData?.keyword || '');
  const [serviceId, setServiceId] = useState(initialData?.service_id || '');

  const handleSave = () => {
    if (!keyword || !serviceId) return;
    onSave({ keyword, service_id: serviceId });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] bg-card">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Mapping' : 'New Keyword Mapping'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Keyword / Phrase</Label>
            <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="e.g. drone photography" />
          </div>
          <div className="space-y-2">
            <Label>Maps to Service</Label>
            <Select value={serviceId} onValueChange={setServiceId}>
              <SelectTrigger><SelectValue placeholder="Select service" /></SelectTrigger>
              <SelectContent>
                {services.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={!keyword || !serviceId}>Save Mapping</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
