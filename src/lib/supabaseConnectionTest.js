import { supabase } from '@/lib/customSupabaseClient';

export async function testSupabaseConnection() {
  console.log('[SupabaseTest] Initiating connection test...');
  try {
    const startTime = performance.now();
    const { data, error, status } = await supabase
      .from('portfolio_projects')
      .select('id')
      .limit(1);
    
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);

    if (error) {
      console.error('[SupabaseTest] Connection test failed:', error);
      return { 
        success: false, 
        error: error.message, 
        details: { code: error.code, hint: error.hint, status, durationMs: duration } 
      };
    }

    console.log(`[SupabaseTest] Connection successful! (${duration}ms)`);
    return { 
      success: true, 
      details: { status, rowCount: data ? data.length : 0, durationMs: duration } 
    };
  } catch (err) {
    console.error('[SupabaseTest] Unexpected error during connection test:', err);
    return { 
      success: false, 
      error: err.message || 'Unknown error occurred', 
      details: err 
    };
  }
}