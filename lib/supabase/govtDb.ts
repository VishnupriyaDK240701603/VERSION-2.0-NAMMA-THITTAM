/**
 * Govt DB Supabase Client
 *
 * Connects to the Government Database that stores all official scheme data.
 * This database is the source of truth for:
 *   - scheme_categories
 *   - schemes
 *   - scheme_documents
 *   - scheme_changes_log
 *
 * Uses expo-secure-store for secure session persistence.
 */

import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";

// ---------------------------------------------------------------------------
// Secure storage adapter for Supabase Auth
// ---------------------------------------------------------------------------
const GovtSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    return await SecureStore.getItemAsync(`govt_${key}`);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(`govt_${key}`, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await SecureStore.deleteItemAsync(`govt_${key}`);
  },
};

// ---------------------------------------------------------------------------
// Environment variables
// ---------------------------------------------------------------------------
const GOVT_SUPABASE_URL = process.env.EXPO_PUBLIC_GOVT_SUPABASE_URL;
const GOVT_SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_GOVT_SUPABASE_ANON_KEY;

if (!GOVT_SUPABASE_URL || !GOVT_SUPABASE_ANON_KEY) {
  throw new Error(
    "[govtDb] Missing EXPO_PUBLIC_GOVT_SUPABASE_URL or EXPO_PUBLIC_GOVT_SUPABASE_ANON_KEY in .env"
  );
}

// ---------------------------------------------------------------------------
// Client instance (singleton)
// ---------------------------------------------------------------------------
export const govtDb = createClient(GOVT_SUPABASE_URL, GOVT_SUPABASE_ANON_KEY, {
  auth: {
    storage: GovtSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default govtDb;
