/**
 * App DB Supabase Client
 *
 * Connects to the Application Database that stores user-facing data:
 *   - users (profiles + eligibility fields)
 *   - saved_schemes
 *   - applied_schemes
 *   - scheme_notes
 *   - notifications
 *   - nearby_help_centers
 *   - sync_log
 *   - scheme_categories (mirror)
 *   - schemes (mirror)
 *   - scheme_documents (mirror)
 *
 * Uses expo-secure-store for secure session persistence.
 */

import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";

// ---------------------------------------------------------------------------
// Secure storage adapter for Supabase Auth
// ---------------------------------------------------------------------------
const AppSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    return await SecureStore.getItemAsync(`app_${key}`);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(`app_${key}`, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await SecureStore.deleteItemAsync(`app_${key}`);
  },
};

// ---------------------------------------------------------------------------
// Environment variables
// ---------------------------------------------------------------------------
const APP_SUPABASE_URL = process.env.EXPO_PUBLIC_APP_SUPABASE_URL;
const APP_SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_APP_SUPABASE_ANON_KEY;

if (!APP_SUPABASE_URL || !APP_SUPABASE_ANON_KEY) {
  throw new Error(
    "[appDb] Missing EXPO_PUBLIC_APP_SUPABASE_URL or EXPO_PUBLIC_APP_SUPABASE_ANON_KEY in .env"
  );
}

// ---------------------------------------------------------------------------
// Client instance (singleton)
// ---------------------------------------------------------------------------
export const appDb = createClient(APP_SUPABASE_URL, APP_SUPABASE_ANON_KEY, {
  auth: {
    storage: AppSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default appDb;
