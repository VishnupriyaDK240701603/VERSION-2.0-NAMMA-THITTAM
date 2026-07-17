/**
 * Session Manager
 *
 * Manages multiple account sessions in expo-secure-store.
 * Supports Gmail-like account switching — stores an array of
 * account sessions, each with username, userId, and fullName.
 */

import * as SecureStore from "expo-secure-store";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface StoredAccount {
  userId: string;
  username: string;
  fullName: string;
  profilePhoto: string | null;
}

interface SessionData {
  accounts: StoredAccount[];
  activeAccountId: string | null;
}

// ---------------------------------------------------------------------------
// SecureStore keys
// ---------------------------------------------------------------------------
const SESSION_KEY = "namma_thittam_sessions";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function loadSessionData(): Promise<SessionData> {
  try {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    if (raw) {
      return JSON.parse(raw) as SessionData;
    }
  } catch {
    // corrupted data — reset
  }
  return { accounts: [], activeAccountId: null };
}

async function saveSessionData(data: SessionData): Promise<void> {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(data));
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Get all stored accounts on the device */
export async function getStoredAccounts(): Promise<StoredAccount[]> {
  const data = await loadSessionData();
  return data.accounts;
}

/** Get the currently active account id */
export async function getActiveAccountId(): Promise<string | null> {
  const data = await loadSessionData();
  return data.activeAccountId;
}

/** Get the active account details */
export async function getActiveAccount(): Promise<StoredAccount | null> {
  const data = await loadSessionData();
  if (!data.activeAccountId) return null;
  return data.accounts.find((a) => a.userId === data.activeAccountId) ?? null;
}

/** Add or update an account and set it as active */
export async function addAccountSession(
  account: StoredAccount
): Promise<void> {
  const data = await loadSessionData();
  const existingIdx = data.accounts.findIndex(
    (a) => a.userId === account.userId
  );
  if (existingIdx >= 0) {
    data.accounts[existingIdx] = account;
  } else {
    data.accounts.push(account);
  }
  data.activeAccountId = account.userId;
  await saveSessionData(data);
}

/** Switch active account to a different stored account */
export async function switchAccount(userId: string): Promise<boolean> {
  const data = await loadSessionData();
  const exists = data.accounts.find((a) => a.userId === userId);
  if (!exists) return false;
  data.activeAccountId = userId;
  await saveSessionData(data);
  return true;
}

/** Remove an account from the device (does NOT delete from server) */
export async function removeAccountFromDevice(
  userId: string
): Promise<void> {
  const data = await loadSessionData();
  data.accounts = data.accounts.filter((a) => a.userId !== userId);
  if (data.activeAccountId === userId) {
    data.activeAccountId =
      data.accounts.length > 0 ? data.accounts[0].userId : null;
  }
  await saveSessionData(data);
}

/** Logout the active account — clears active but keeps account in list */
export async function logoutActiveAccount(): Promise<void> {
  const data = await loadSessionData();
  data.activeAccountId = null;
  await saveSessionData(data);
}

/** Clear all sessions from the device */
export async function clearAllSessions(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

/** Check if there are any stored accounts */
export async function hasStoredAccounts(): Promise<boolean> {
  const data = await loadSessionData();
  return data.accounts.length > 0;
}

/** Update stored account info (e.g. after profile edit) */
export async function updateStoredAccount(
  userId: string,
  updates: Partial<Omit<StoredAccount, "userId">>
): Promise<void> {
  const data = await loadSessionData();
  const idx = data.accounts.findIndex((a) => a.userId === userId);
  if (idx >= 0) {
    data.accounts[idx] = { ...data.accounts[idx], ...updates };
    await saveSessionData(data);
  }
}
