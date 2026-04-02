
import { supabase } from './customSupabaseClient';

const DEFAULT_CATEGORIES = [
  { name: 'Events', slug: 'events', is_published: true, display_order: 1 },
  { name: 'Weddings', slug: 'weddings', is_published: true, display_order: 2 },
  { name: 'Music Videos', slug: 'music-videos', is_published: true, display_order: 3 },
  { name: 'Brand/Commercial', slug: 'brand-commercial', is_published: true, display_order: 4 },
  { name: 'Portraits', slug: 'portraits', is_published: true, display_order: 5 },
  { name: 'Photography', slug: 'photography', is_published: true, display_order: 6 }
];

export async function ensurePortfoliosExist() {
  try {
    const { data: existing, error } = await supabase.from('portfolios').select('slug');
    if (error) throw error;

    const existingSlugs = new Set(existing.map(p => p.slug));
    const toInsert = DEFAULT_CATEGORIES.filter(c => !existingSlugs.has(c.slug));

    if (toInsert.length > 0) {
      const { error: insertError } = await supabase.from('portfolios').insert(toInsert);
      if (insertError) throw insertError;
      console.log(`Created ${toInsert.length} default portfolios.`);
    }
  } catch (err) {
    console.error('Failed to initialize portfolios:', err);
  }
}
