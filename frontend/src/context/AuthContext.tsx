import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  loading: boolean;
  login: (token: string, userData: any) => void;
  logout: () => void;
  demoLogin: (role: UserRole) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('ecocycle_auth_token'));
  const [role, setRole] = useState<UserRole | null>((localStorage.getItem('ecocycle_user_role') as UserRole) || null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      setRole(res.data.role);
    } catch (err) {
      console.error('Failed to fetch profile', err);
      // If server is not ready, keep local state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = (authToken: string, userData: any) => {
    localStorage.setItem('ecocycle_auth_token', authToken);
    localStorage.setItem('ecocycle_user_role', userData.role);
    setToken(authToken);
    setRole(userData.role);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('ecocycle_auth_token');
    localStorage.removeItem('ecocycle_user_role');
    setToken(null);
    setUser(null);
    setRole(null);
  };

  const demoLogin = async (targetRole: UserRole) => {
    setLoading(true);
    try {
      const res = await api.post(`/auth/demo-login/${targetRole}`);
      login(res.data.access_token, {
        id: res.data.user_id,
        role: res.data.role,
        full_name: res.data.full_name,
        email: res.data.email,
        phone: res.data.phone,
        wallet_balance: targetRole === 'collector' ? 4820 : targetRole === 'recycler' ? 45000 : 650
      });
      await fetchProfile();
    } catch (err) {
      console.error('Demo login API failed, using fallback mock', err);
      // Robust mock fallback so demo ALWAYS works even during local server boot
      const mockProfiles: Record<UserRole, any> = {
        citizen: { id: 1, full_name: 'Aarav Sharma', role: 'citizen', phone: '9876543210', wallet_balance: 650 },
        collector: { id: 2, full_name: 'Ramesh Kumar (EcoCycle Collector)', role: 'collector', phone: '9876543211', wallet_balance: 4820 },
        recycler: { id: 3, full_name: 'GreenEarth Polymers Pvt Ltd', role: 'recycler', phone: '9876543212', wallet_balance: 45000 },
        government: { id: 4, full_name: 'Dr. Priya Deshmukh', role: 'government', phone: '9876543213', wallet_balance: 0 },
        super_admin: { id: 5, full_name: 'Super Administrator', role: 'super_admin', phone: '9876543214', wallet_balance: 0 },
      };
      const mockUser = mockProfiles[targetRole];
      login('mock-token-sih-2026', mockUser);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, role, loading, login, logout, demoLogin, refreshProfile: fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
