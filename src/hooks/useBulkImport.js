import { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

export function useBulkImport() {
  const [isImporting, setIsImporting] = useState(false);
  const [importResults, setImportResults] = useState(null);

  const bulkImport = async (items) => {
    setIsImporting(true);
    setImportResults(null);

    // Calculate approximate payload size to ensure it doesn't exceed reasonable limits
    const payloadString = JSON.stringify(items);
    const payloadSizeMB = new Blob([payloadString]).size / (1024 * 1024);
    
    if (payloadSizeMB > 500) {
      setImportResults({
        successCount: 0,
        failedCount: items.length,
        errors: [`Data payload size exceeds the 500 MB limit (${payloadSizeMB.toFixed(2)} MB). Please import fewer items.`]
      });
      setIsImporting(false);
      return { success: false, error: 'Payload exceeds 500 MB limit' };
    }

    const dbItems = items.map(item => ({
      title: item.data.title,
      description: item.data.description,
      featured_image_url: item.data.featured_image_url,
      media_type: item.data.media_type,
      tags: item.data.tags,
      is_published: item.data.is_published,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));

    try {
      // Supabase bulk insert
      const { data, error } = await supabase
        .from('portfolio_projects')
        .insert(dbItems)
        .select();

      if (error) {
        throw error;
      }

      setImportResults({
        successCount: data.length,
        failedCount: 0,
        errors: []
      });
      return { success: true, count: data.length };

    } catch (err) {
      console.error('[BulkImport] Error:', err);
      setImportResults({
        successCount: 0,
        failedCount: items.length,
        errors: [err.message || 'Bulk insert failed']
      });
      return { success: false, error: err.message };
    } finally {
      setIsImporting(false);
    }
  };

  return {
    isImporting,
    importResults,
    bulkImport
  };
}