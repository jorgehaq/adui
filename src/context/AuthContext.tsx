import { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { getToken, getRefreshToken, setTokens, clearTokens } from '@/utils/token';
import api from '@/api/axios';

const authApi = api;

interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!getToken());

  const login = async (email: string, password: string) => {
    const { data } = await authApi.post("/login/", { email, password });
    const { access, refresh } = data;
    setTokens(access, refresh);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    try {
      const refresh = getRefreshToken();
      if (refresh) {
        await authApi.post("/logout/", { refresh_token: refresh });
      }
    } catch (_e) {
      // Ignorar error
    } finally {
      clearTokens();
      setIsAuthenticated(false);
    }
  };

  const refresh = async () => {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      const { data } = await authApi.post("/token/refresh/", { refresh: refreshToken });
      setTokens(data.access, refreshToken);
      setIsAuthenticated(true);
    } else {
      logout();
    }
  };

  useEffect(() => {
    // Auto-refresh logic can be added here
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};