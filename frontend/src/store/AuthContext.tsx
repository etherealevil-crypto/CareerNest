import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { authService } from "../services/auth.service";
import type { User } from "../types";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    role?: string;
  }) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: false,
  refreshUser: async () => undefined,
  login: async () => undefined,
  register: async () => undefined,
  logout: () => undefined
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("careernest_token");

    if (!token) {
      setUser(null);
      return;
    }

    const currentUser = await authService.me();
    setUser(currentUser);
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        await refreshUser();
      } catch {
        localStorage.removeItem("careernest_token");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      refreshUser,
      login: async (payload: { email: string; password: string }) => {
        const response = await authService.login(payload);
        localStorage.setItem("careernest_token", response.token);
        setUser(response.user);
        toast.success("С возвращением");
      },
      register: async (payload: {
        fullName: string;
        email: string;
        password: string;
        role?: string;
      }) => {
        const response = await authService.register(payload);
        localStorage.setItem("careernest_token", response.token);
        setUser(response.user);
        toast.success("Аккаунт успешно создан");
      },
      logout: () => {
        localStorage.removeItem("careernest_token");
        setUser(null);
        toast.success("Вы вышли из аккаунта");
      }
    }),
    [isLoading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
