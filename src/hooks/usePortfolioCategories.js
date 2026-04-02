
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { ensurePortfoliosExist } from '@/lib/initializePortfolios';
import { useToast } from '@/components/ui/use-toast';

export function usePortfolioCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('portfolios')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setCategories(data || []);
      return data;
    } catch (err) {
      toast({ title: 'Error fetching categories', description: err.message, variant: 'destructive' });
      return [];
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const getPortfolioByCategory = useCallback((categoryName) => {
    return categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
  }, [categories]);

  const initAndFetch = useCallback(async () => {
    await ensurePortfoliosExist();
    return fetchCategories();
  }, [fetchCategories]);

  return { categories, loading, fetchCategories, getPortfolioByCategory, initAndFetch, ensureDefaultPortfolios: ensurePortfoliosExist };
}
