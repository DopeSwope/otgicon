
import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useLead() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (fetchError) throw fetchError;
      setLeads(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const channel = supabase.channel('leads_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setLeads((prev) => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setLeads((prev) => prev.map(l => l.id === payload.new.id ? payload.new : l));
        } else if (payload.eventType === 'DELETE') {
          setLeads((prev) => prev.filter(l => l.id !== payload.old.id));
        }
      })
      .subscribe();
      
    return () => supabase.removeChannel(channel);
  }, []);

  const createLead = async (data) => {
    try {
      const { data: newLead, error } = await supabase.from('leads').insert([data]).select().single();
      if (error) throw error;
      return { success: true, data: newLead };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateLeadStatus = async (id, status) => {
    try {
      const { error } = await supabase.from('leads').update({ status }).eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateLeadRevenue = async (id, revenue_amount) => {
    try {
      const { error } = await supabase.from('leads').update({ revenue_amount }).eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteLead = async (id) => {
    try {
      const { error } = await supabase.from('leads').delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getNewLeadCount = useCallback(() => {
    return leads.filter(l => l.status === 'New' || !l.status).length;
  }, [leads]);

  return {
    leads,
    loading,
    isLoading: loading,
    error,
    fetchLeads,
    createLead,
    updateLeadStatus,
    updateLeadRevenue,
    deleteLead,
    getNewLeadCount
  };
}
