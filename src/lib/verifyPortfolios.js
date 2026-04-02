
import { supabase } from '@/lib/customSupabaseClient';

export async function verifyPortfolioData() {
  console.log('Starting portfolio verification...');
  const report = {
    totalPortfolios: 0,
    duplicates: [],
    missingData: [],
    mediaIssues: [],
    eventsCheck: null,
    weddingsCheck: null
  };

  try {
    // 1. Fetch all portfolios
    const { data: portfolios, error: portError } = await supabase
      .from('portfolios')
      .select('*');

    if (portError) throw portError;

    report.totalPortfolios = portfolios.length;

    // 2. Check for duplicates and missing slugs
    const slugCounts = {};
    portfolios.forEach(p => {
      if (!p.slug) {
        report.missingData.push({ id: p.id, issue: 'Missing slug', name: p.name });
        return;
      }
      const s = p.slug.toLowerCase().trim();
      slugCounts[s] = (slugCounts[s] || 0) + 1;
      
      if (s === 'events') report.eventsCheck = p;
      if (s === 'weddings') report.weddingsCheck = p;
    });

    for (const [slug, count] of Object.entries(slugCounts)) {
      if (count > 1) {
        report.duplicates.push({ slug, count });
      }
    }

    // 3. Verify media links
    const { data: media, error: mediaError } = await supabase
      .from('portfolio_media')
      .select('id, portfolio_id, media_url');

    if (mediaError) throw mediaError;

    const validPortfolioIds = new Set(portfolios.map(p => p.id));
    
    media.forEach(m => {
      if (!m.portfolio_id) {
        report.mediaIssues.push({ id: m.id, issue: 'No portfolio_id assigned' });
      } else if (!validPortfolioIds.has(m.portfolio_id)) {
        report.mediaIssues.push({ id: m.id, issue: 'Orphaned media (linked portfolio does not exist)', portfolio_id: m.portfolio_id });
      }
    });

    console.log('Verification Complete:', report);
    return report;
  } catch (err) {
    console.error('Verification failed:', err);
    throw err;
  }
}
