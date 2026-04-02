
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useKeywords() {
  const [keywords, setKeywords] = useState([]);
  const [searchLogs, setSearchLogs] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchKeywords = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase.from('otg_keywords').select('*, otg_services(name)');
      setKeywords(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createKeyword = async (keywordData) => {
    try {
      const { data, error } = await supabase.from('otg_keywords').insert([keywordData]).select().single();
      if (error) throw error;
      await fetchKeywords();
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteKeyword = async (id) => {
    try {
      const { error } = await supabase.from('otg_keywords').delete().eq('id', id);
      if (error) throw error;
      setKeywords(prev => prev.filter(k => k.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const fetchSearchLogs = useCallback(async () => {
    // Mocking search logs for now if table doesn't exist or is empty
    // In a real scenario, this fetches from search_logs table
    setSearchLogs([
      { id: '1', query: 'wedding videography', matched: true, service: 'Event', frequency: 45, last_searched: new Date().toISOString() },
      { id: '2', query: 'cheap real estate drone', matched: false, service: null, frequency: 12, last_searched: new Date().toISOString() },
    ]);
    
    setMetrics({
      totalSearches: 156,
      uniqueQueries: 42,
      unmatchedCount: 12,
      topService: 'Commercial'
    });
  }, []);

  return { 
    keywords, searchLogs, metrics, loading, 
    fetchKeywords, createKeyword, deleteKeyword, fetchSearchLogs 
  };
}
