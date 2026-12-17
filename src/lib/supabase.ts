import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Supabase environment variables are missing.');
}

// Keep the Supabase auth session isolated to this browser tab.
// sessionStorage is separate from localStorage and is cleared when the tab closes.
const TAB_SESSION_ID_KEY = 'arsfamtech:tab-session-id';

function getTabSessionId(): string {
  let tabSessionId = window.sessionStorage.getItem(TAB_SESSION_ID_KEY);

  if (!tabSessionId) {
    tabSessionId = window.crypto.randomUUID();
    window.sessionStorage.setItem(TAB_SESSION_ID_KEY, tabSessionId);
  }

  return tabSessionId;
}

const tabSessionId = getTabSessionId();

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      storage: window.sessionStorage,
      storageKey: `arsfamtech-auth-${tabSessionId}`,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
