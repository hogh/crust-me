import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fetchMe, login as apiLogin, logout as apiLogout, type MeResponse } from "../lib/api";

type AuthState = {
  loading: boolean;
  me: MeResponse | null;
  error: string | null;
  refresh: () => Promise<void>;
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    const next = await fetchMe();
    setMe(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const next = await fetchMe();
        if (!cancelled) setMe(next);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "auth_failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (password: string) => {
    setError(null);
    await apiLogin(password);
    await refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    setError(null);
    await apiLogout();
    await refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ loading, me, error, refresh, login, logout }),
    [loading, me, error, refresh, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
