
import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useSiteSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase.from('site_settings').select('*');
      if (fetchError) throw fetchError;
      if (data) {
        const settingsObj = data.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {});
        setSettings(settingsObj);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const channel = supabase.channel('site_settings_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, (payload) => {
        fetchSettings();
      })
      .subscribe();
      
    return () => supabase.removeChannel(channel);
  }, [fetchSettings]);

  const updateSetting = async (key, value) => {
    try {
      const { error } = await supabase.from('site_settings').upsert({ key, value });
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  return {
    settings, loading, isLoading: loading, error,
    fetchSettings, updateSetting
  };
}
