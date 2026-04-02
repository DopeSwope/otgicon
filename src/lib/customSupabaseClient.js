import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xhwpmohgfmtnbewssbnu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhod3Btb2hnZm10bmJld3NzYm51Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MTI0MzEsImV4cCI6MjA4NzA4ODQzMX0.G56ggoViXUiM0GKXR3ZtyoRhuUMPZNQlExh-Oo7C5LY';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
