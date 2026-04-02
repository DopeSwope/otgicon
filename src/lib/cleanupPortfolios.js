
import { supabase } from '@/lib/customSupabaseClient';

export async function cleanupDuplicatePortfolios() {
  console.log('Starting portfolio cleanup...');
  try {
    // Fetch all portfolios ordered by created_at ascending (oldest first)
    const { data: portfolios, error } = await supabase
      .from('portfolios')
      .select('id, slug, created_at')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching portfolios for cleanup:', error);
      throw error;
    }

    const seenSlugs = new Set();
    const duplicatesToDelete = [];
    const validPortfolios = [];

    portfolios.forEach(portfolio => {
      if (!portfolio.slug) return;
      
      const normalizedSlug = portfolio.slug.toLowerCase().trim();
      if (seenSlugs.has(normalizedSlug)) {
        duplicatesToDelete.push(portfolio.id);
      } else {
        seenSlugs.add(normalizedSlug);
        validPortfolios.push(portfolio);
      }
    });

    let duplicatesRemoved = 0;

    if (duplicatesToDelete.length > 0) {
      console.log(`Found ${duplicatesToDelete.length} duplicates. Deleting...`);
      
      // Delete in batches of 100 to be safe
      const batchSize = 100;
      for (let i = 0; i < duplicatesToDelete.length; i += batchSize) {
        const batch = duplicatesToDelete.slice(i, i + batchSize);
        const { error: deleteError } = await supabase
          .from('portfolios')
          .delete()
          .in('id', batch);
          
        if (deleteError) {
          console.error('Error deleting batch:', deleteError);
        } else {
          duplicatesRemoved += batch.length;
        }
      }
    } else {
      console.log('No duplicates found.');
    }

    const result = {
      duplicatesFound: duplicatesToDelete.length,
      duplicatesRemoved,
      remainingCount: validPortfolios.length
    };
    
    console.log('Cleanup complete:', result);
    return result;
  } catch (err) {
    console.error('Cleanup failed:', err);
    throw err;
  }
}
