
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useAdminSettings() {
  const [fields, setFields] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchFields = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('booking_form_fields')
        .select('*')
        .order('display_order');
      if (error) {
        // Fallback to default fields if table doesn't exist yet
        setFields([
          { id: '1', name: 'Name', type: 'text', is_required: true, is_default: true, display_order: 0 },
          { id: '2', name: 'Email', type: 'email', is_required: true, is_default: true, display_order: 1 },
          { id: '3', name: 'Phone', type: 'phone', is_required: false, is_default: true, display_order: 2 },
          { id: '4', name: 'Preferred date', type: 'date', is_required: false, is_default: true, display_order: 3 },
          { id: '5', name: 'Message', type: 'textarea', is_required: true, is_default: true, display_order: 4 },
        ]);
        return;
      }
      setFields(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveField = async (fieldData) => {
    try {
      // Mocking DB save
      if (fieldData.id) {
        setFields(prev => prev.map(f => f.id === fieldData.id ? { ...f, ...fieldData } : f));
      } else {
        setFields(prev => [...prev, { ...fieldData, id: Date.now().toString(), display_order: prev.length }]);
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteField = async (id) => {
    try {
      setFields(prev => prev.filter(f => f.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const reorderFields = async (orderedIds) => {
    try {
      setFields(prev => {
        const newArr = [...prev];
        orderedIds.forEach((id, idx) => {
          const item = newArr.find(f => f.id === id);
          if (item) item.display_order = idx;
        });
        return newArr.sort((a, b) => a.display_order - b.display_order);
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('site_settings').select('*');
      if (!error && data) {
        const settingsObj = data.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {});
        setSettings(settingsObj);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveSetting = async (key, value) => {
    try {
      setSettings(prev => ({ ...prev, [key]: value }));
      await supabase.from('site_settings').upsert({ key, value });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  return {
    fields, settings, loading,
    fetchFields, saveField, deleteField, reorderFields,
    fetchSettings, saveSetting
  };
}
