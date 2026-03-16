'use client';
/**
 * PrepVista AI — Auth Context Provider
 * Global authentication state management.
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api, ApiUser } from '@/lib/api';
import { useRouter } from 'next/navigation';

export type User = ApiUser;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshUser = async () => {
    try {
      api.loadTokens();
      if (!api.getToken()) {
        setUser(null);
        setLoading(false);
        return;
      }
      const data = await api.getMe<User>();
      setUser(data);
    } catch {
      setUser(null);
      api.clearTokens();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    await api.login(email, password);
    await refreshUser();
    router.push('/dashboard');
  };

  const signup = async (email: string, password: string, fullName: string) => {
    await api.signup(email, password, fullName);
    await refreshUser();
    router.push('/dashboard');
  };

  const logout = () => {
    api.logout();
    setUser(null);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
