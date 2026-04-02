import { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useCaseStudies(options = {}) {
  const [caseStudies, setCaseStudies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCaseStudies();
  }, [options.projectId, options.isPublishedOnly]);

  const fetchCaseStudies = async () => {
    setLoading(true);
    try {
      let query = supabase.from('case_studies').select(`
        *,
        projects ( title, client_id )
      `);

      if (options.isPublishedOnly !== false) {
        query = query.eq('is_published', true);
      }

      if (options.projectId) {
        query = query.eq('project_id', options.projectId);
      }

      const { data, error: err } = await query.order('created_at', { ascending: false });

      if (err) throw err;
      setCaseStudies(data || []);
    } catch (err) {
      setError(err);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return { caseStudies, loading, error, refetch: fetchCaseStudies };
}