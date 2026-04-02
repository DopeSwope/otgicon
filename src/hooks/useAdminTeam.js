
import { useState, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useAdminTeam() {
  const [members, setMembers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('admin_users').select('*');
      if (error) {
        setMembers([
          { id: '1', name: 'Admin User', email: 'admin@example.com', role: 'Owner', is_active: true, last_login: new Date().toISOString() }
        ]);
        return;
      }
      setMembers(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActivity = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('activity_log').select('*, admin_users(name, avatar_url)').order('created_at', { ascending: false }).limit(50);
      if (error) {
        setActivity([
          { id: '1', admin_user_id: '1', action: 'updated Site Settings', entity_type: 'Settings', created_at: new Date().toISOString(), admin_users: { name: 'Admin User' } }
        ]);
        return;
      }
      setActivity(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateRole = async (userId, newRole) => {
    try {
      const { error } = await supabase.from('admin_users').update({ role: newRole }).eq('id', userId);
      if (error) throw error;
      setMembers(prev => prev.map(m => m.id === userId ? { ...m, role: newRole } : m));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  return {
    members, activity, loading,
    fetchMembers, fetchActivity, updateRole
  };
}
