import { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useCaseStudyCustomizations(caseStudyId) {
  const [customization, setCustomization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (caseStudyId) fetchCustomization();
  }, [caseStudyId]);

  const fetchCustomization = async () => {
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from('case_study_customizations')
        .select('*')
        .eq('case_study_id', caseStudyId)
        .single();

      if (err && err.code !== 'PGRST116') throw err; // Ignore not found error
      setCustomization(data || null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return { customization, loading, error, refetch: fetchCustomization };
}