/**
 * COFFEE BREW - Supabase Configuration
 * Multi-device Cloud Sync & Database Connection
 * 
 * Instructions:
 * 1. Create a free project at https://supabase.com
 * 2. Paste your Project URL and Anon Public Key below or directly into the Admin Dashboard UI.
 * 3. Never expose your Service Role (Secret) Key here. Only use the public Anon Key.
 */

// Default configuration with override support from localStorage or window env
export const DEFAULT_SUPABASE_CONFIG = {
  // Replace with your Supabase Project URL (e.g. "https://abcdefghijklmnopqrst.supabase.co")
  url: "https://xuxwzchvbtrmjlduvypk.supabase.co",
  // Replace with your Supabase Anon Public Key (starts with eyJhbGciOi...)
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy_anon_key_for_setup",
  storageBucket: "specials-images"
};

/**
 * Retrieves the active Supabase configuration.
 * Prioritizes window.__ENV__, then localStorage overrides saved by the cafe owner in the Admin Dashboard,
 * and falls back to DEFAULT_SUPABASE_CONFIG.
 */
export function getActiveSupabaseConfig() {
  const customUrl = (typeof window !== "undefined" && window.localStorage)
    ? window.localStorage.getItem("COFFEE_BREW_SUPABASE_URL")
    : null;

  const customAnonKey = (typeof window !== "undefined" && window.localStorage)
    ? window.localStorage.getItem("COFFEE_BREW_SUPABASE_ANON_KEY")
    : null;

  const envUrl = (typeof window !== "undefined" && window.__ENV__ && window.__ENV__.VITE_SUPABASE_URL) 
    ? window.__ENV__.VITE_SUPABASE_URL 
    : null;

  const envAnonKey = (typeof window !== "undefined" && window.__ENV__ && window.__ENV__.VITE_SUPABASE_ANON_KEY) 
    ? window.__ENV__.VITE_SUPABASE_ANON_KEY 
    : null;

  const activeUrl = customUrl || envUrl || DEFAULT_SUPABASE_CONFIG.url;
  const activeAnonKey = customAnonKey || envAnonKey || DEFAULT_SUPABASE_CONFIG.anonKey;

  const isConfigured = Boolean(
    activeUrl && 
    activeAnonKey && 
    !activeUrl.includes("dummy") && 
    !activeAnonKey.includes("dummy") &&
    activeUrl.startsWith("https://")
  );

  return {
    url: activeUrl,
    anonKey: activeAnonKey,
    storageBucket: DEFAULT_SUPABASE_CONFIG.storageBucket,
    isConfigured
  };
}

/**
 * Saves updated Supabase connection details into browser storage.
 */
export function saveSupabaseConfig(url, anonKey) {
  if (typeof window !== "undefined" && window.localStorage) {
    if (url) window.localStorage.setItem("COFFEE_BREW_SUPABASE_URL", url.trim());
    if (anonKey) window.localStorage.setItem("COFFEE_BREW_SUPABASE_ANON_KEY", anonKey.trim());
  }
}

/**
 * Clears custom saved Supabase credentials.
 */
export function clearSupabaseConfig() {
  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.removeItem("COFFEE_BREW_SUPABASE_URL");
    window.localStorage.removeItem("COFFEE_BREW_SUPABASE_ANON_KEY");
  }
}
