import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { USERS } from "../config/users";

const AUTH_KEY = "florida-220-auth-user";

interface AuthContextValue {
  user: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function readStoredUser(): string | null {
  try {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored && USERS.some((candidate) => candidate.username === stored)) {
      return stored;
    }
  } catch {
    // localStorage may be unavailable; treat as logged out.
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(readStoredUser);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_KEY, user);
      else localStorage.removeItem(AUTH_KEY);
    } catch {
      // Ignore storage failures; session simply will not persist.
    }
  }, [user]);

  const login = async (username: string, password: string) => {
    const normalized = username.trim().toLowerCase();
    const record = USERS.find((candidate) => candidate.username.toLowerCase() === normalized);
    if (!record) return false;
    const hash = await sha256Hex(password);
    if (hash !== record.passwordHash) return false;
    setUser(record.username);
    return true;
  };

  const logout = () => setUser(null);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
