"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useRouter } from "next/navigation";

const API_BASE = "http://localhost:3001/api/v1";
const AUTH_BASE = `${API_BASE}/auth`;

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  targetRole?: string;
  location?: string;
  linkedIn?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  targetRole: string | null;
  location: string | null;
  linkedIn: string | null;
  createdAt: string;
}

interface AuthContextValue {
  accessToken: string | null;
  isLoading: boolean;
  user: UserProfile | null;
  isUserLoading: boolean;
  userError: string | null;
  refetchUser: () => Promise<void>;
  updateUser: (user: UserProfile) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(false);
  const [userError, setUserError] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);

  const refresh = useCallback(async (): Promise<string | null> => {
    try {
      const res = await fetch(`${AUTH_BASE}/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        setAccessToken(null);
        return null;
      }
      const { accessToken: token } = await res.json();
      setAccessToken(token);
      return token;
    } catch {
      setAccessToken(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setIsLoading(false));
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${AUTH_BASE}/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error ?? "Login failed");
    }
    const { accessToken: token } = await res.json();
    setAccessToken(token);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await fetch(`${AUTH_BASE}/register`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error ?? "Registration failed");
    }
    const { accessToken: token } = await res.json();
    setAccessToken(token);
  }, []);

  const logout = useCallback(async () => {
    await fetch(`${AUTH_BASE}/logout`, {
      method: "POST",
      credentials: "include",
    });
    setAccessToken(null);
    setUser(null);
    router.push("/login");
  }, [router]);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}): Promise<Response> => {
      const buildHeaders = (token: string | null) => ({
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {}),
      });
      let res = await fetch(url, {
        ...options,
        credentials: "include",
        headers: buildHeaders(tokenRef.current),
      });
      if (res.status === 401) {
        const newToken = await refresh();
        if (!newToken) {
          router.push("/login");
          throw new Error("Session expired. Please log in again.");
        }
        res = await fetch(url, {
          ...options,
          credentials: "include",
          headers: buildHeaders(newToken),
        });
      }
      return res;
    },
    [refresh, router],
  );

  const refetchUser = useCallback(async () => {
    setIsUserLoading(true);
    setUserError(null);
    try {
      const res = await authFetch(`${API_BASE}/users/me`);
      if (!res.ok) throw new Error("Failed to load profile.");
      const data: UserProfile = await res.json();
      setUser(data);
    } catch (err) {
      setUserError((err as Error).message);
    } finally {
      setIsUserLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (accessToken) {
      refetchUser();
    } else {
      setUser(null);
    }
  }, [accessToken, refetchUser]);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        isLoading,
        user,
        isUserLoading,
        userError,
        refetchUser,
        updateUser: setUser,
        login,
        register,
        logout,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
