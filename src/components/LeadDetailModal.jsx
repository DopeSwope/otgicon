
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useLeads } from '@/hooks/useLeads';
import { useLeadRevenue } from '@/hooks/useLeadRevenue';
import { Loader2, Trash2, Save } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function LeadDetailModal({ leadId, isOpen, onClose, onUpdated }) {
  const { fetchLeadById, updateLeadStatus, addLeadNote, deleteLeadNote } = useLeads();
  const { updateLeadRevenue } = useLeadRevenue();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [revenueInput, setRevenueInput] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [isSavingRevenue, setIsSavingRevenue] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && leadId) {
      loadLead();
    } else {
      setLead(null);
    }
  }, [isOpen, leadId]);

  const loadLead = async () => {
    setLoading(true);
    const data = await fetchLeadById(leadId);
    setLead(data);
    setRevenueInput(data?.revenue || '');
    setLoading(false);
  };

  const handleStatusChange = async (newStatus) => {
    if (!lead) return;
    const res = await updateLeadStatus(lead.id, newStatus);
    if (res.success) {
      setLead({ ...lead, status: newStatus });
      toast({ title: 'Status Updated', description: `Lead status changed to ${newStatus}` });
      if (onUpdated) onUpdated();
    }
  };

  const handleSaveRevenue = async () => {
    if (!lead) return;
    setIsSavingRevenue(true);
    const success = await updateLeadRevenue(lead.id, Number(revenueInput) || 0);
    setIsSavingRevenue(false);
    if (success && onUpdated) onUpdated();
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !lead) return;
    setIsSubmittingNote(true);
    const res = await addLeadNote(lead.id, newNote.trim());
    if (res.success) {
      setNewNote('');
      toast({ title: 'Note Added' });
      await loadLead();
    }
    setIsSubmittingNote(false);
  };

  const handleDeleteNote = async (noteId) => {
    if (window.confirm("Delete this note?")) {
      const res = await deleteLeadNote(noteId);
      if (res.success) {
        toast({ title: 'Note Deleted' });
        await loadLead();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px] h-[85vh] flex flex-col p-0 gap-0 overflow-hidden bg-background">
        {loading || !lead ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <DialogHeader className="px-6 py-4 border-b border-border bg-card shrink-0">
              <div className="flex items-center justify-between pr-8">
                <div>
                  <DialogTitle className="text-2xl font-playfair">{lead.name}</DialogTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline">{lead.source}</Badge>
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      {lead.status}
                    </Badge>
                  </div>
                </div>
                <div className="w-48">
                  <Select value={lead.status} onValueChange={handleStatusChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="converted">Converted</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </DialogHeader>

            <Tabs defaultValue="details" className="flex-1 flex flex-col overflow-hidden">
              <div className="px-6 py-2 border-b border-border shrink-0 bg-card">
                <TabsList className="w-full justify-start h-10 bg-transparent p-0 gap-6">
                  <TabsTrigger value="details" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0">Details</TabsTrigger>
                  <TabsTrigger value="notes" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0">Notes ({(lead.lead_notes_new || []).length})</TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-4">
                <TabsContent value="details" className="m-0 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input value={lead.email || ''} readOnly className="bg-muted/50" />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input value={lead.phone || ''} readOnly className="bg-muted/50" />
                    </div>
                    <div className="space-y-2">
                      <Label>Service Category</Label>
                      <Input value={lead.service_category || 'N/A'} readOnly className="bg-muted/50" />
                    </div>
                    <div className="space-y-2">
                      <Label>Submitted On</Label>
                      <Input value={new Date(lead.created_at).toLocaleString()} readOnly className="bg-muted/50" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Client Budget</Label>
                      <div className="currency-input-wrapper">
                        <span className="currency-symbol">$</span>
                        <Input 
                          value={lead.budget ? Number(lead.budget).toLocaleString() : 'N/A'} 
                          readOnly 
                          className="bg-muted/50 font-medium currency-input" 
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Revenue Tracked</Label>
                      <div className="flex gap-2">
                        <div className="currency-input-wrapper">
                          <span className="currency-symbol">$</span>
                          <Input 
                            type="number" 
                            step="0.01"
                            className="currency-input bg-background"
                            value={revenueInput} 
                            onChange={(e) => setRevenueInput(e.target.value)} 
                          />
                        </div>
                        <Button onClick={handleSaveRevenue} disabled={isSavingRevenue} size="icon" className="shrink-0 px-3 w-auto">
                          {isSavingRevenue ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />} Save
                        </Button>
                      </div>
                    </div>

                    <div className="col-span-2 space-y-2">
                      <Label>Message</Label>
                      <div className="p-3 bg-muted/50 rounded-md text-sm border border-border min-h-[100px] whitespace-pre-wrap">
                        {lead.message || 'No message provided.'}
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="m-0 space-y-6 flex flex-col h-full">
                  <div className="space-y-4">
                    <Textarea 
                      placeholder="Add a new note..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="resize-none"
                      rows={3}
                    />
                    <Button onClick={handleAddNote} disabled={isSubmittingNote || !newNote.trim()}>
                      {isSubmittingNote && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Add Note
                    </Button>
                  </div>
                  
                  <div className="space-y-4 mt-6">
                    {(lead.lead_notes_new || []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map((note) => (
                      <div key={note.id} className="bg-card border border-border rounded-lg p-4 shadow-sm group">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-muted-foreground">{new Date(note.created_at).toLocaleString()}</span>
                          <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive" onClick={() => handleDeleteNote(note.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <p className="text-sm whitespace-pre-wrap text-card-foreground/90">{note.note}</p>
                      </div>
                    ))}
                    {(lead.lead_notes_new || []).length === 0 && <p className="text-center text-muted-foreground py-8 text-sm">No notes yet.</p>}
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
