
import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { ensureUserProfile } from '@/lib/ensureUserProfile';
import { validateAndClearSession } from '@/lib/sessionValidator';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          throw sessionError;
        }

        if (mounted) {
          setCurrentUser(session?.user ?? null);
          if (session?.user) {
            await fetchUserRole(session.user.id, session.user.email);
          } else {
            setLoading(false);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        if (mounted) {
          setError(err);
          setLoading(false);
        }
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (mounted) {
        setCurrentUser(session?.user ?? null);
        if (session?.user) {
          setLoading(true);
          await fetchUserRole(session.user.id, session.user.email);
        } else {
          setUserRole(null);
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const fetchUserRole = async (userId, email) => {
    try {
      const profile = await ensureUserProfile(userId, email);
      const role = profile?.role || 'member';
      
      console.log('AuthContext: Setting user role to:', role);
      setUserRole(role);
      return role;
    } catch (err) {
      console.error('AuthContext: Error fetching user role:', err);
      setUserRole('member');
      setError(err);
      return 'member';
    } finally {
      setLoading(false);
    }
  };

  const signInWithPassword = async (email, password) => {
    setError(null);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      return { data, error: null };
    } catch (err) {
      setError(err);
      return { data: null, error: err };
    }
  };

  const signUp = async (email, password) => {
    setError(null);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
      if (signUpError) throw signUpError;
      return { data, error: null };
    } catch (err) {
      setError(err);
      return { data: null, error: err };
    }
  };

  const signOut = async () => {
    try {
      const result = await validateAndClearSession();
      setCurrentUser(null);
      setUserRole(null);
      return result;
    } catch (err) {
      console.error("AuthContext signOut error:", err);
      setCurrentUser(null);
      setUserRole(null);
      setError(err);
      return { success: false, error: err };
    }
  };

  const getRedirectPath = (role) => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'member') return '/member-dashboard';
    if (role === 'client') return '/client-dashboard';
    return '/';
  };

  const value = {
    currentUser,
    userRole,
    isAdmin: userRole === 'admin',
    isClient: userRole === 'client',
    isMember: userRole === 'member',
    signInWithPassword,
    signUp,
    signOut,
    getRedirectPath,
    loading,
    error
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
