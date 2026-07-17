/**
 * Search History Utility
 *
 * Stores last 10 unique searches in expo-secure-store.
 * New search → front of array.
 * Duplicate → moved to front.
 */

import * as SecureStore from "expo-secure-store";

const STORAGE_KEY = "search_history";
const MAX_HISTORY = 10;

/** Get all stored search queries */
export async function getSearchHistory(): Promise<string[]> {
  try {
    const raw = await SecureStore.getItemAsync(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

/** Add a search query to history (moves to front if duplicate) */
export async function addSearchQuery(query: string): Promise<string[]> {
  const trimmed = query.trim();
  if (!trimmed) return await getSearchHistory();

  const history = await getSearchHistory();
  // Remove duplicate if exists
  const filtered = history.filter((q) => q.toLowerCase() !== trimmed.toLowerCase());
  // Add to front
  filtered.unshift(trimmed);
  // Trim to max
  const updated = filtered.slice(0, MAX_HISTORY);

  await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

/** Clear all search history */
export async function clearSearchHistory(): Promise<void> {
  await SecureStore.deleteItemAsync(STORAGE_KEY);
}
