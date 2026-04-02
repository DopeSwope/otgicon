
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function usePageContent(slug) {
  const [page, setPage] = useState(null);
  const [sections, setSections] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContent = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const { data: pageData, error: pageError } = await supabase
        .from('pages')
        .select('*')
        .eq('slug', slug)
        .single();
        
      if (pageError && pageError.code !== 'PGRST116') throw pageError;

      if (pageData) {
        setPage(pageData);
        const { data: sectionData, error: sectionError } = await supabase
          .from('page_sections')
          .select('*')
          .eq('page_id', pageData.id)
          .order('section_order', { ascending: true });
          
        if (sectionError) throw sectionError;
        setSections(sectionData || []);
      }

      const { data: settingsData } = await supabase.from('page_settings').select('*');
      if (settingsData) {
        const settingsObj = settingsData.reduce((acc, curr) => ({...acc, [curr.key]: curr.value}), {});
        setSettings(settingsObj);
      }
    } catch (err) {
      console.error('Error fetching page content:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const updatePageContent = async (id, updates) => {
    const { error } = await supabase.from('pages').update(updates).eq('id', id);
    if (!error) fetchContent();
    return { error };
  };

  const updateSectionContent = async (id, updates) => {
    const { error } = await supabase.from('page_sections').update(updates).eq('id', id);
    if (!error) fetchContent();
    return { error };
  };

  return { page, sections, settings, loading, error, refetch: fetchContent, updatePageContent, updateSectionContent };
}
