/**
 * useAuth Hook — Auth Context Provider
 *
 * Manages authentication state, login, logout, registration,
 * and multi-account session management.
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { appDb } from "../lib/supabase/appDb";
import {
  addAccountSession,
  getActiveAccount,
  getStoredAccounts,
  logoutActiveAccount,
  removeAccountFromDevice,
  switchAccount,
  updateStoredAccount,
  StoredAccount,
} from "../lib/auth/sessionManager";
import { hashPassword, verifyPassword } from "../lib/auth/passwordUtils";
import type { User, UserInsert, UserUpdate } from "../types/database";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  currentUser: User | null;
  storedAccounts: StoredAccount[];
}

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: UserInsert) => Promise<{ success: boolean; error?: string; userId?: string }>;
  logout: () => Promise<void>;
  switchToAccount: (userId: string) => Promise<boolean>;
  removeAccount: (userId: string) => Promise<void>;
  refreshAccounts: () => Promise<void>;
  updateProfile: (userId: string, data: UserUpdate) => Promise<{ success: boolean; error?: string }>;
  checkUsernameAvailable: (username: string) => Promise<boolean>;
  fetchUserById: (userId: string) => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isLoading: true,
    isAuthenticated: false,
    currentUser: null,
    storedAccounts: [],
  });

  // Load session on app start
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const [accounts, activeAccount] = await Promise.all([
        getStoredAccounts(),
        getActiveAccount(),
      ]);

      if (activeAccount) {
        const user = await fetchUserByIdInternal(activeAccount.userId);
        setState({
          isLoading: false,
          isAuthenticated: !!user,
          currentUser: user,
          storedAccounts: accounts,
        });
      } else {
        setState({
          isLoading: false,
          isAuthenticated: false,
          currentUser: null,
          storedAccounts: accounts,
        });
      }
    } catch {
      setState({
        isLoading: false,
        isAuthenticated: false,
        currentUser: null,
        storedAccounts: [],
      });
    }
  };

  // Fetch user from Supabase
  const fetchUserByIdInternal = async (
    userId: string
  ): Promise<User | null> => {
    try {
      const { data, error } = await appDb
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();
      if (error || !data) return null;
      return data as User;
    } catch {
      return null;
    }
  };

  const fetchUserById = useCallback(async (userId: string) => {
    return fetchUserByIdInternal(userId);
  }, []);

  // Login
  const login = useCallback(
    async (
      username: string,
      password: string
    ): Promise<{ success: boolean; error?: string }> => {
      try {
        const normalizedUsername = username.toLowerCase().trim();

        const { data, error } = await appDb
          .from("users")
          .select("*")
          .ilike("username", normalizedUsername)
          .single();

        if (error || !data) {
          return { success: false, error: "invalid_credentials" };
        }

        const user = data as User;
        const passwordValid = await verifyPassword(password, user.password);
        if (!passwordValid) {
          return { success: false, error: "invalid_credentials" };
        }

        // Update last_active_at
        await appDb
          .from("users")
          .update({ last_active_at: new Date().toISOString() })
          .eq("id", user.id);

        // Store session
        await addAccountSession({
          userId: user.id,
          username: user.username,
          fullName: user.full_name || user.username,
          profilePhoto: user.profile_photo,
        });

        const accounts = await getStoredAccounts();

        setState({
          isLoading: false,
          isAuthenticated: true,
          currentUser: user,
          storedAccounts: accounts,
        });

        return { success: true };
      } catch {
        return { success: false, error: "network_error" };
      }
    },
    []
  );

  // Register
  const register = useCallback(
    async (
      insertData: UserInsert
    ): Promise<{ success: boolean; error?: string; userId?: string }> => {
      try {
        // Hash password before storing
        const hashedPwd = await hashPassword(insertData.password);
        const normalizedUsername = insertData.username.toLowerCase().trim();

        const payload: UserInsert = {
          ...insertData,
          username: normalizedUsername,
          password: hashedPwd,
        };

        const { data, error } = await appDb
          .from("users")
          .insert(payload)
          .select("*")
          .single();

        if (error) {
          if (error.message?.includes("duplicate") || error.code === "23505") {
            return { success: false, error: "username_taken" };
          }
          return { success: false, error: error.message };
        }

        const user = data as User;

        // Store session
        await addAccountSession({
          userId: user.id,
          username: user.username,
          fullName: user.full_name || user.username,
          profilePhoto: user.profile_photo,
        });

        const accounts = await getStoredAccounts();

        setState({
          isLoading: false,
          isAuthenticated: true,
          currentUser: user,
          storedAccounts: accounts,
        });

        return { success: true, userId: user.id };
      } catch {
        return { success: false, error: "network_error" };
      }
    },
    []
  );

  // Logout
  const logout = useCallback(async () => {
    await logoutActiveAccount();
    const accounts = await getStoredAccounts();
    setState({
      isLoading: false,
      isAuthenticated: false,
      currentUser: null,
      storedAccounts: accounts,
    });
  }, []);

  // Switch account
  const switchToAccount = useCallback(async (userId: string) => {
    const success = await switchAccount(userId);
    if (success) {
      const user = await fetchUserByIdInternal(userId);
      const accounts = await getStoredAccounts();
      setState({
        isLoading: false,
        isAuthenticated: !!user,
        currentUser: user,
        storedAccounts: accounts,
      });
    }
    return success;
  }, []);

  // Remove account from device
  const removeAccount = useCallback(async (userId: string) => {
    await removeAccountFromDevice(userId);
    const accounts = await getStoredAccounts();
    const activeAcc = await getActiveAccount();

    if (activeAcc) {
      const user = await fetchUserByIdInternal(activeAcc.userId);
      setState({
        isLoading: false,
        isAuthenticated: !!user,
        currentUser: user,
        storedAccounts: accounts,
      });
    } else {
      setState({
        isLoading: false,
        isAuthenticated: false,
        currentUser: null,
        storedAccounts: accounts,
      });
    }
  }, []);

  // Refresh stored accounts list
  const refreshAccounts = useCallback(async () => {
    const accounts = await getStoredAccounts();
    setState((prev) => ({ ...prev, storedAccounts: accounts }));
  }, []);

  // Update profile
  const updateProfile = useCallback(
    async (
      userId: string,
      data: UserUpdate
    ): Promise<{ success: boolean; error?: string }> => {
      try {
        const { error } = await appDb
          .from("users")
          .update({ ...data, updated_at: new Date().toISOString() })
          .eq("id", userId);

        if (error) {
          return { success: false, error: error.message };
        }

        // Refresh current user
        const user = await fetchUserByIdInternal(userId);
        if (user) {
          await updateStoredAccount(userId, {
            fullName: user.full_name || user.username,
            profilePhoto: user.profile_photo,
          });
          const accounts = await getStoredAccounts();
          setState((prev) => ({
            ...prev,
            currentUser: user,
            storedAccounts: accounts,
          }));
        }

        return { success: true };
      } catch {
        return { success: false, error: "network_error" };
      }
    },
    []
  );

  // Check username availability
  const checkUsernameAvailable = useCallback(
    async (username: string): Promise<boolean> => {
      try {
        const { data, error } = await appDb
          .from("users")
          .select("id")
          .ilike("username", username.toLowerCase().trim())
          .maybeSingle();

        if (error) return false;
        return !data;
      } catch {
        return false;
      }
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        switchToAccount,
        removeAccount,
        refreshAccounts,
        updateProfile,
        checkUsernameAvailable,
        fetchUserById,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

export default useAuth;
