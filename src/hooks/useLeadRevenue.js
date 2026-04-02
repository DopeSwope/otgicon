
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';

export function useLeadRevenue() {
  const [loading, setLoading] = useState(false);

  const fetchLeadRevenue = useCallback(async (leadId) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('revenue')
        .eq('id', leadId)
        .single();
      if (error) throw error;
      return data?.revenue || 0;
    } catch (err) {
      console.error('Error fetching revenue:', err);
      return 0;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateLeadRevenue = async (leadId, amount) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('leads')
        .update({ revenue: amount })
        .eq('id', leadId);
      if (error) throw error;
      toast({ title: 'Success', description: 'Revenue updated successfully' });
      return true;
    } catch (err) {
      console.error('Error updating revenue:', err);
      toast({ title: 'Error', description: 'Failed to update revenue', variant: 'destructive' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getTotalRevenue = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('leads').select('revenue');
      if (error) throw error;
      return data.reduce((sum, lead) => sum + (Number(lead.revenue) || 0), 0);
    } catch (err) {
      console.error('Error getting total revenue:', err);
      return 0;
    }
  }, []);

  const getRevenueByCategory = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('leads').select('revenue, service_category');
      if (error) throw error;
      const grouped = data.reduce((acc, lead) => {
        const cat = lead.service_category || 'Uncategorized';
        acc[cat] = (acc[cat] || 0) + (Number(lead.revenue) || 0);
        return acc;
      }, {});
      return Object.entries(grouped).map(([name, value]) => ({ name, value }));
    } catch (err) {
      console.error('Error getting revenue by category:', err);
      return [];
    }
  }, []);

  const getRevenueByStatus = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('leads').select('revenue, status');
      if (error) throw error;
      const grouped = data.reduce((acc, lead) => {
        const stat = lead.status || 'new';
        acc[stat] = (acc[stat] || 0) + (Number(lead.revenue) || 0);
        return acc;
      }, {});
      return Object.entries(grouped).map(([name, value]) => ({ name, value }));
    } catch (err) {
      console.error('Error getting revenue by status:', err);
      return [];
    }
  }, []);

  return {
    loading,
    fetchLeadRevenue,
    updateLeadRevenue,
    getTotalRevenue,
    getRevenueByCategory,
    getRevenueByStatus
  };
}
