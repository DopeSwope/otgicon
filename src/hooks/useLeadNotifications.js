
import { supabase } from '@/lib/customSupabaseClient';

export function useLeadNotifications() {
  const sendEmailNotification = async (leadData) => {
    try {
      // Stub for edge function invocation
      const { error } = await supabase.functions.invoke('notify-lead-email', {
        body: JSON.stringify({ lead: leadData })
      });
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Failed to send email notification', err);
      return { success: false, error: err.message };
    }
  };

  const sendWebhookNotification = async (leadData) => {
    try {
      const { error } = await supabase.functions.invoke('notify-lead-webhook', {
        body: JSON.stringify({ lead: leadData })
      });
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Failed to send webhook notification', err);
      return { success: false, error: err.message };
    }
  };

  const getDailyDigest = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('lead-daily-digest');
      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Failed to fetch daily digest', err);
      return null;
    }
  };

  return { sendEmailNotification, sendWebhookNotification, getDailyDigest };
}
