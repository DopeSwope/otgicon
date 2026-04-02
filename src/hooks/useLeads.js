
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';

export function useLeads() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLeads = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase.from('leads').select('*').order('created_at', { ascending: false });
      
      if (filters.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }
      
      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      return data || [];
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError(err);
      toast({ title: 'Error', description: 'Failed to fetch leads.', variant: 'destructive' });
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLeadById = useCallback(async (id) => {
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('leads')
        .select(`
          *,
          lead_notes_new (
            id, note, created_at, created_by
          )
        `)
        .eq('id', id)
        .single();
        
      if (fetchError) throw fetchError;
      return data;
    } catch (err) {
      console.error('Error fetching lead details:', err);
      toast({ title: 'Error', description: 'Failed to fetch lead details.', variant: 'destructive' });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateLeadStatus = async (id, status) => {
    try {
      const { error: updateError } = await supabase
        .from('leads')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
        
      if (updateError) throw updateError;
      return { success: true };
    } catch (err) {
      console.error('Error updating status:', err);
      toast({ title: 'Error', description: 'Failed to update status.', variant: 'destructive' });
      return { success: false, error: err };
    }
  };

  const addLeadNote = async (leadId, note) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) throw new Error("Not authenticated");

      const { data, error: insertError } = await supabase
        .from('lead_notes_new')
        .insert([{
          lead_id: leadId,
          note,
          created_by: userData.user.id
        }])
        .select()
        .single();
        
      if (insertError) throw insertError;
      return { success: true, data };
    } catch (err) {
      console.error('Error adding note:', err);
      toast({ title: 'Error', description: 'Failed to add note.', variant: 'destructive' });
      return { success: false, error: err };
    }
  };

  const deleteLeadNote = async (noteId) => {
    try {
      const { error: deleteError } = await supabase
        .from('lead_notes_new')
        .delete()
        .eq('id', noteId);
        
      if (deleteError) throw deleteError;
      return { success: true };
    } catch (err) {
      console.error('Error deleting note:', err);
      toast({ title: 'Error', description: 'Failed to delete note.', variant: 'destructive' });
      return { success: false, error: err };
    }
  };

  const deleteLead = async (id) => {
    try {
      const { error: deleteError } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);
        
      if (deleteError) throw deleteError;
      return { success: true };
    } catch (err) {
      console.error('Error deleting lead:', err);
      toast({ title: 'Error', description: 'Failed to delete lead.', variant: 'destructive' });
      return { success: false, error: err };
    }
  };

  return {
    loading,
    error,
    fetchLeads,
    fetchLeadById,
    updateLeadStatus,
    addLeadNote,
    deleteLeadNote,
    deleteLead
  };
}
