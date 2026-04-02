import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function usePortfolioItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPortfolioItems = useCallback(async () => {
    if (!supabase) {
      console.error('Supabase client is not initialized.');
      setError('Database connection error.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      console.log('[usePortfolioItems] Fetching portfolio items...');
      
      const { data, error, status, statusText } = await supabase
        .from('portfolio_projects')
        .select('*')
        // Allow admins to see all in management panel by removing hardcoded eq if needed later, 
        // but keeping it as is based on existing logic, just adding robust logging.
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[usePortfolioItems] Supabase fetch error:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
          status,
          statusText
        });
        throw new Error(error.message || 'Failed to fetch portfolio items');
      }

      console.log(`[usePortfolioItems] Successfully fetched ${data?.length || 0} items.`);
      setItems(data || []);
      setError(null);
    } catch (err) {
      console.error('[usePortfolioItems] Unexpected error during fetch:', err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  const addPortfolioItem = async (itemData) => {
    try {
      console.log('[usePortfolioItems] Adding new item:', itemData);
      const { data, error } = await supabase
        .from('portfolio_projects')
        .insert([{
          ...itemData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();
        
      if (error) {
        console.error('[usePortfolioItems] Insert error:', error);
        throw error;
      }
      setItems((prev) => [data, ...prev]);
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  };

  const updatePortfolioItem = async (id, updates) => {
    try {
      console.log(`[usePortfolioItems] Updating item ${id}:`, updates);
      const { data, error } = await supabase
        .from('portfolio_projects')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
        
      if (error) {
        console.error('[usePortfolioItems] Update error:', error);
        throw error;
      }
      setItems((prev) => prev.map((item) => (item.id === id ? data : item)));
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  };

  const deletePortfolioItem = async (id) => {
    try {
      console.log(`[usePortfolioItems] Deleting item ${id}`);
      const { error } = await supabase.from('portfolio_projects').delete().eq('id', id);
      if (error) {
        console.error('[usePortfolioItems] Delete error:', error);
        throw error;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      return { error: null };
    } catch (err) {
      return { error: err };
    }
  };

  return {
    items,
    loading,
    error,
    fetchPortfolioItems,
    addPortfolioItem,
    updatePortfolioItem,
    deletePortfolioItem,
  };
}