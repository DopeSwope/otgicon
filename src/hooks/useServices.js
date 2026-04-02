
import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('services')
        .select('*')
        .order('display_order', { ascending: true });
        
      if (fetchError) throw fetchError;
      setServices(data || []);
      return data;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const channel = supabase.channel('services_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'services' }, (payload) => {
        fetchServices();
      })
      .subscribe();
      
    return () => supabase.removeChannel(channel);
  }, [fetchServices]);

  const createService = async (serviceData) => {
    try {
      const { data, error } = await supabase.from('services').insert([serviceData]).select().single();
      if (error) throw error;
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const updateService = async (serviceId, serviceData) => {
    try {
      const { data, error } = await supabase.from('services').update(serviceData).eq('id', serviceId).select().single();
      if (error) throw error;
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const deleteService = async (serviceId) => {
    try {
      const { error } = await supabase.from('services').delete().eq('id', serviceId);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  return { services, loading, isLoading: loading, error, fetchServices, createService, updateService, deleteService };
}
