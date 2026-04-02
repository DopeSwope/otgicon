
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

export function usePortfolios() {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  const fetchPortfolios = useCallback(async (includeUnpublished = false) => {
    setLoading(true);
    setError(null);
    try {
      // Ensure we fetch as a list of objects. Avoiding count joins if they cause coercion issues.
      let query = supabase.from('portfolios')
        .select('*')
        .order('display_order', { ascending: true });
        
      if (!includeUnpublished) {
        query = query.eq('is_published', true);
      }
      
      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      
      setPortfolios(data || []);
      return data || [];
    } catch (err) {
      console.error("Error fetching portfolios:", err);
      setError(err.message);
      toast({ title: 'Error fetching portfolios', description: err.message, variant: 'destructive' });
      return [];
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const createPortfolio = async (data) => {
    try {
      const { error } = await supabase.from('portfolios').insert([data]);
      if (error) throw error;
      toast({ title: 'Success', description: 'Portfolio created successfully.' });
      fetchPortfolios(true);
      return true;
    } catch (err) {
      toast({ title: 'Creation failed', description: err.message, variant: 'destructive' });
      return false;
    }
  };

  const updatePortfolio = async (id, data) => {
    try {
      const { error } = await supabase.from('portfolios').update(data).eq('id', id);
      if (error) throw error;
      toast({ title: 'Success', description: 'Portfolio updated successfully.' });
      fetchPortfolios(true);
      return true;
    } catch (err) {
      toast({ title: 'Update failed', description: err.message, variant: 'destructive' });
      return false;
    }
  };

  const deletePortfolio = async (id) => {
    try {
      const { error } = await supabase.from('portfolios').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Success', description: 'Portfolio deleted successfully.' });
      fetchPortfolios(true);
      return true;
    } catch (err) {
      toast({ title: 'Deletion failed', description: err.message, variant: 'destructive' });
      return false;
    }
  };

  const reorderPortfolios = async (reorderedItems) => {
    try {
      const updates = reorderedItems.map((item, index) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        display_order: index,
      }));
      const { error } = await supabase.from('portfolios').upsert(updates);
      if (error) throw error;
      fetchPortfolios(true);
    } catch (err) {
      toast({ title: 'Reorder failed', description: err.message, variant: 'destructive' });
    }
  };

  return { portfolios, loading, error, fetchPortfolios, createPortfolio, updatePortfolio, deletePortfolio, reorderPortfolios };
}
