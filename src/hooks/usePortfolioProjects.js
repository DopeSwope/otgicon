import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function usePortfolioProjects(options = {}) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProjects = useCallback(async () => {
    if (!supabase) {
      console.error('Supabase client is not initialized.');
      setError(new Error('Database connection error.'));
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      console.log('[usePortfolioProjects] Fetching projects with options:', options);
      
      let query = supabase.from('portfolio_projects').select(`
        *,
        projects ( title, description, client_id )
      `);

      if (options.isPublishedOnly !== false) {
        query = query.eq('is_published', true);
      }
      
      if (options.category && options.category !== 'All') {
        query = query.eq('category', options.category);
      }

      const { data, error: err, status, statusText } = await query.order('created_at', { ascending: false });

      if (err) {
        console.error('[usePortfolioProjects] Supabase query error:', {
          message: err.message,
          details: err.details,
          hint: err.hint,
          code: err.code,
          status,
          statusText
        });
        throw err;
      }

      let filtered = data || [];
      if (options.search) {
        const s = options.search.toLowerCase();
        filtered = filtered.filter(p => 
          p.title?.toLowerCase().includes(s) || 
          p.projects?.title?.toLowerCase().includes(s)
        );
      }

      console.log(`[usePortfolioProjects] Fetched ${filtered.length} projects successfully.`);
      setProjects(filtered);
    } catch (err) {
      console.error('[usePortfolioProjects] Unexpected error:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [options.category, options.search, options.isPublishedOnly]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return { projects, loading, error, refetch: fetchProjects };
}