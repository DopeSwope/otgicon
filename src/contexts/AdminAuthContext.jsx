
import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const syncAdminUser = async (sessionUser) => {
      try {
        const fallbackUser = {
          id: sessionUser.id,
          email: sessionUser.email,
          name: sessionUser.user_metadata?.name || sessionUser.email.split('@')[0] || 'User',
          role: 'Owner', // Fallback role
          avatar_url: sessionUser.user_metadata?.avatar_url || null,
          is_active: true,
          last_login: new Date().toISOString()
        };

        const { data: existingUser, error: fetchError } = await supabase
          .from('admin_users')
          .select('*')
          .eq('id', sessionUser.id)
          .maybeSingle();

        if (fetchError && fetchError.code !== 'PGRST116') {
          console.error("Error fetching admin profile:", fetchError);
          if (mounted) setCurrentUser({ ...sessionUser, ...fallbackUser });
          toast({
            title: "Warning",
            description: "Admin profile sync failed, but you can still log in. Some features may be limited.",
            variant: "destructive"
          });
          return;
        }

        const roleToSet = existingUser?.role || 'Viewer';
        if (!existingUser) {
          const { count, error: countError } = await supabase
            .from('admin_users')
            .select('*', { count: 'exact', head: true });
          
          if (!countError && count === 0) {
            fallbackUser.role = 'Owner';
          }
        } else {
          fallbackUser.role = existingUser.role;
          fallbackUser.name = existingUser.name || fallbackUser.name;
          fallbackUser.avatar_url = existingUser.avatar_url || fallbackUser.avatar_url;
        }

        const { data: upsertedUser, error: upsertError } = await supabase
          .from('admin_users')
          .upsert({
            id: sessionUser.id,
            email: sessionUser.email,
            name: fallbackUser.name,
            role: fallbackUser.role,
            avatar_url: fallbackUser.avatar_url,
            is_active: true,
            last_login: new Date().toISOString()
          }, { onConflict: 'id' })
          .select()
          .single();

        if (upsertError) {
          console.error("Error upserting admin profile:", upsertError);
          if (mounted) setCurrentUser({ ...sessionUser, ...(existingUser || fallbackUser) });
          toast({
            title: "Warning",
            description: "Admin profile sync failed, but you can still log in. Some features may be limited.",
            variant: "destructive"
          });
        } else if (mounted) {
          setCurrentUser({ ...sessionUser, ...upsertedUser });
        }
      } catch (err) {
        console.error("Profile sync error:", err);
        if (mounted) {
           setCurrentUser({ 
             id: sessionUser.id, 
             email: sessionUser.email, 
             name: sessionUser.email.split('@')[0], 
             role: 'Owner' 
           });
           toast({
            title: "Warning",
            description: "Admin profile sync failed, but you can still log in. Some features may be limited.",
            variant: "destructive"
          });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    const initAuth = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;

        if (session?.user) {
          await syncAdminUser(session.user);
        } else {
          if (mounted) setLoading(false);
        }
      } catch (err) {
        console.error("Auth init error:", err);
        if (mounted) {
          setError("Something went wrong. Please try again.");
          setLoading(false);
        }
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (mounted) {
        if (session?.user) {
          setLoading(true);
          await syncAdminUser(session.user);
        } else {
          setCurrentUser(null);
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      
      toast({
        title: "Success",
        description: "Successfully logged in.",
      });
      // User sync will be handled by the onAuthStateChange listener
      return { success: true };
    } catch (err) {
      console.error("Login error:", err);
      const userMessage = err.message === 'Invalid login credentials' 
        ? 'Invalid email or password.' 
        : 'Something went wrong. Please try again.';
      setError(userMessage);
      setLoading(false);
      return { success: false, error: userMessage };
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setCurrentUser(null);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <AdminAuthContext.Provider value={{ 
      user: currentUser, 
      currentUser, 
      loading, 
      isLoading: loading, 
      error, 
      login, 
      logout, 
      isAuthenticated: !!currentUser,
      userRole: currentUser?.role 
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => useContext(AdminAuthContext);
