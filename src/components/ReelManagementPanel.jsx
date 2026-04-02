
import React, { useState, useEffect } from 'react';
import { useReels } from '@/hooks/useReels';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Plus, Settings2, Trash2, Video } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import ReelMediaModal from './ReelMediaModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function ReelManagementPanel() {
  const { fetchReels, createReel, updateReel, deleteReel } = useReels();
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedReel, setSelectedReel] = useState(null);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingReel, setEditingReel] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', is_active: true });

  const loadData = async () => {
    setLoading(true);
    const data = await fetchReels({ activeOnly: false });
    setReels(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenMedia = (reel) => {
    setSelectedReel(reel);
    setIsMediaModalOpen(true);
  };

  const handleOpenEdit = (reel = null) => {
    if (reel) {
      setEditingReel(reel);
      setFormData({ name: reel.name, description: reel.description || '', is_active: reel.is_active });
    } else {
      setEditingReel(null);
      setFormData({ name: '', description: '', is_active: true });
    }
    setIsEditModalOpen(true);
  };

  const handleSaveReel = async () => {
    if (!formData.name.trim()) {
      toast({ title: "Validation Error", description: "Name is required", variant: "destructive" });
      return;
    }
    
    let result;
    if (editingReel) {
      result = await updateReel(editingReel.id, formData);
    } else {
      result = await createReel(formData);
    }

    if (result.success) {
      toast({ title: "Success", description: `Reel ${editingReel ? 'updated' : 'created'} successfully.` });
      setIsEditModalOpen(false);
      loadData();
    } else {
      toast({ title: "Error", description: "Failed to save reel.", variant: "destructive" });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this reel?")) {
      const result = await deleteReel(id);
      if (result.success) {
        toast({ title: "Deleted", description: "Reel deleted." });
        loadData();
      }
    }
  };

  const handleToggleActive = async (reel, checked) => {
    const result = await updateReel(reel.id, { is_active: checked });
    if (result.success) {
      setReels(reels.map(r => r.id === reel.id ? { ...r, is_active: checked } : r));
    }
  };

  if (loading && reels.length === 0) {
    return <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-card p-4 rounded-xl border border-border">
        <div>
          <h2 className="text-xl font-bold font-playfair">Manage Reels</h2>
          <p className="text-sm text-muted-foreground">Organize media into curated slideshows or collections.</p>
        </div>
        <Button onClick={() => handleOpenEdit()}>
          <Plus className="w-4 h-4 mr-2" /> Create Reel
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reels.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No reels created yet.
                </TableCell>
              </TableRow>
            ) : (
              reels.map((reel) => (
                <TableRow key={reel.id}>
                  <TableCell className="font-medium">
                    {reel.name}
                    {reel.description && <p className="text-xs text-muted-foreground mt-1 truncate max-w-[250px]">{reel.description}</p>}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm">
                      <Video className="w-4 h-4 mr-2 text-muted-foreground" />
                      {reel.media_items?.length || 0}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Switch 
                      checked={reel.is_active} 
                      onCheckedChange={(checked) => handleToggleActive(reel, checked)} 
                    />
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleOpenMedia(reel)}>
                      Manage Media
                    </Button>
                    <Button variant="secondary" size="icon" className="w-8 h-8" onClick={() => handleOpenEdit(reel)}>
                      <Settings2 className="w-4 h-4" />
                    </Button>
                    <Button variant="destructive" size="icon" className="w-8 h-8" onClick={() => handleDelete(reel.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ReelMediaModal 
        isOpen={isMediaModalOpen} 
        onClose={() => setIsMediaModalOpen(false)} 
        reel={selectedReel}
        onRefresh={loadData}
      />

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingReel ? 'Edit Reel' : 'Create Reel'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Reel Name</Label>
              <Input 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                placeholder="e.g. Homepage Hero Reel" 
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input 
                value={formData.description} 
                onChange={(e) => setFormData({...formData, description: e.target.value})} 
                placeholder="Brief description..." 
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Active Status</Label>
              <Switch 
                checked={formData.is_active} 
                onCheckedChange={(checked) => setFormData({...formData, is_active: checked})} 
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveReel}>Save Reel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
