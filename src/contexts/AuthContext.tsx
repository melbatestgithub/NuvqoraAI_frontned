
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { authApi } from "../api/auth";
import type { User } from "../types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    fullName: string,
    password: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("kady_token");

    if (!token) {
      setLoading(false);
      return;
    }

    authApi.me()
      .then((currentUser) => setUser(currentUser))
      .catch(() => {
        localStorage.removeItem("kady_token");
        localStorage.removeItem("kady_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const result = await authApi.login({ email, password });

    localStorage.setItem("kady_token", result.access_token);
    localStorage.setItem("kady_user", JSON.stringify(result.user));

    setUser(result.user);
  };

  const register = async (
    email: string,
    fullName: string,
    password: string
  ) => {
    await authApi.register({
      email,
      full_name: fullName,
      password,
    });

    await login(email, password);
  };

  const logout = () => {
    localStorage.removeItem("kady_token");
    localStorage.removeItem("kady_user");
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
