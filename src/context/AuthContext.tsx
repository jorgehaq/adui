import { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { getToken, getRefreshToken, setTokens, clearTokens } from '@/utils/token';
import api from '@/api/axios';

const authApi = api;

interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username: string, tenant_id: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!getToken());

  const login = async (email: string, password: string) => {
    try {
      const { data } = await authApi.post("/auth/login/", { email, password });
      const { access, refresh } = data;
      setTokens(access, refresh);
      setIsAuthenticated(true);
    }
    catch (error: any){
      throw new Error(
        error.response?.data?.non_field_errors?.[0] || 
        error.response?.data?.detail || 
        'Credenciales inválidas'
      );
    }
  };

  const register = async (email: string, password: string, username: string, tenant_id: string) => {
    try {
      console.log("Enviando a backend:", { email, password, username, tenant_id: Number(tenant_id) });
      const { data } = await authApi.post("/auth/register/", { email, password, username, tenant_id: Number(tenant_id), role: "user" });
      const { access, refresh } = data;
      setTokens(access, refresh);
      setIsAuthenticated(true);
    }
    catch (error: any)  {
      // Propaga el error con detalles específicos
      throw new Error(error.response?.data?.username?.[0] || error.response?.data?.email?.[0] || 'Error en registro');
    }
  };

  const logout = async () => {
    try {
      const refresh = getRefreshToken();
      if (refresh) {
        await authApi.post("/auth/logout/", { refresh_token: refresh });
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
      const { data } = await authApi.post("/auth/token/refresh/", { refresh: refreshToken });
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
    <AuthContext.Provider value={{ isAuthenticated, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};