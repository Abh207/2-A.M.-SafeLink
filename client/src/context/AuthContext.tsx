import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, setCsrfToken } from '../lib/api';
import type { AuthUser } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  simulationMode: boolean;
  refreshSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    hostelBlock?: string;
    roomPreference?: string;
  }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateProfile: (payload: {
    name: string;
    hostelBlock: string | null;
    roomPreference: string | null;
  }) => Promise<AuthUser>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [simulationMode, setSimulationMode] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiRequest<{
        user: AuthUser | null;
        csrfToken: string | null;
        simulationMode: boolean;
      }>('/api/auth/me');
      setUser(data.user);
      setCsrfToken(data.csrfToken);
      setSimulationMode(data.simulationMode);
    } catch {
      // Keep emergency path accessible even if session check fails offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<{ user: AuthUser; csrfToken: string }>('/api/auth/login', {
      method: 'POST',
      skipCsrf: true,
      body: JSON.stringify({ email, password }),
    });
    setUser(data.user);
    setCsrfToken(data.csrfToken);
    return data.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    hostelBlock?: string;
    roomPreference?: string;
  }) => {
    const data = await apiRequest<{ user: AuthUser; csrfToken: string }>('/api/auth/register', {
      method: 'POST',
      skipCsrf: true,
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    setCsrfToken(data.csrfToken);
    return data.user;
  };

  const logout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST', skipCsrf: true });
    setUser(null);
    setCsrfToken(null);
  };

  const updateProfile = async (payload: {
    name: string;
    hostelBlock: string | null;
    roomPreference: string | null;
  }) => {
    const data = await apiRequest<{ user: AuthUser }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        simulationMode,
        refreshSession,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
