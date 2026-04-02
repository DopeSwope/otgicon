import { supabase } from '@/lib/customSupabaseClient';

/**
 * Ensures a user profile exists in the profiles table.
 * If it doesn't exist (e.g., first login), it creates one with a default role.
 */
export async function ensureUserProfile(userId, email) {
  try {
    // Attempt to fetch existing profile
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    // PGRST116 means zero rows found - this is expected for new users
    if (error && error.code !== 'PGRST116') {
      console.error('Error querying profile:', error);
      throw error;
    }

    if (data) {
      console.log('Profile found for user:', userId, 'Role:', data.role);
      return data;
    }

    console.log('Profile not found (0 rows). Creating default member profile for:', userId);
    
    const newProfile = {
      id: userId,
      email: email || '',
      role: 'member',
      created_at: new Date().toISOString()
    };

    const { data: insertedData, error: insertError } = await supabase
      .from('profiles')
      .insert([newProfile])
      .select()
      .single();

    if (insertError) {
      console.error('Error creating default profile:', insertError);
      // Return the newProfile object anyway so the app can continue gracefully
      return newProfile;
    }

    console.log('Successfully created profile:', insertedData);
    return insertedData;
  } catch (err) {
    console.error('ensureUserProfile caught an unexpected error:', err);
    // Graceful fallback to prevent app crashing
    return { id: userId, email: email || '', role: 'member' };
  }
}