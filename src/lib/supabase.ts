
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://eakiltwrhjoyqhcylxvv.supabase.co';

const supabasePublishableKey =
  'sb_publishable_Em_rva9AzCiqKkfIQeuHrQ__8QmVt_c';

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
