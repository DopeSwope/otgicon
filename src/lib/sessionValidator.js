import { supabase } from '@/lib/customSupabaseClient';

export async function validateAndClearSession() {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.warn('Error fetching session before logout:', sessionError.message);
    }
    
    if (!session) {
      console.warn('No active session found during logout.');
      return { success: true };
    }
    
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      // Handle 403, session_not_found, or missing session claim gracefully
      if (
        error.status === 403 || 
        error.message?.includes('session_not_found') || 
        error.message?.includes('Session from session_id claim in JWT does not exist')
      ) {
        console.warn('Session not found error during logout, gracefully clearing local state.');
        return { success: true };
      }
      throw error;
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error during logout process:', error);
    // Return false but don't throw, allowing the caller to clear local state anyway
    return { success: false, error };
  }
}