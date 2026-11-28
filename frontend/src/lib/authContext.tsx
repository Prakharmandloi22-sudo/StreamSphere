'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from './types';
import { api } from './api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  loginAsDemoRole: (role: Role) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  loginAsDemoRole: async () => {},
  logout: () => {},
  refreshProfile: async () => {}
});

// Demo accounts for rapid switching & reviewer assessment
const DEMO_CREDENTIALS: Record<Role, { email: string; pass: string }> = {
  VIEWER: { email: 'viewer@streamsphere.tv', pass: 'Password123!' },
  CONTENT_EDITOR: { email: 'editor@streamsphere.tv', pass: 'Password123!' },
  MEDIA_OPS: { email: 'mediaops@streamsphere.tv', pass: 'Password123!' },
  SUBSCRIPTION_SUPPORT: { email: 'support@streamsphere.tv', pass: 'Password123!' },
  ADMIN: { email: 'admin@streamsphere.tv', pass: 'Password123!' }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const initAuth = async () => {
    try {
      const token = localStorage.getItem('streamsphere_token');
      if (token) {
        const res = await api.getMe();
        setUser(res.user);
      } else {
        // Auto login as Viewer Alex Mercer by default
        await loginAsDemoRole('VIEWER');
      }
    } catch (err) {
      // Fallback auto login
      await loginAsDemoRole('VIEWER').catch(() => {});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Generate device id if not present
    if (typeof window !== 'undefined' && !localStorage.getItem('streamsphere_device_id')) {
      localStorage.setItem('streamsphere_device_id', `device_${Math.random().toString(36).substring(2, 9)}`);
    }
    initAuth();
  }, []);

  const loginAsDemoRole = async (role: Role) => {
    setLoading(true);
    try {
      const creds = DEMO_CREDENTIALS[role];
      const res = await api.login({ email: creds.email, password: creds.pass });
      localStorage.setItem('streamsphere_token', res.accessToken);
      localStorage.setItem('streamsphere_refresh_token', res.refreshToken);
      setUser(res.user);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('streamsphere_token');
    localStorage.removeItem('streamsphere_refresh_token');
    setUser(null);
  };

  const refreshProfile = async () => {
    try {
      const res = await api.getMe();
      setUser(res.user);
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginAsDemoRole, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
