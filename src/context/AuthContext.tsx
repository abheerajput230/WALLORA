import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  joinedAt: string;
}

interface AuthContextType {
  user: CustomerUser | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (name: string, email: string, phone: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AUTH_STORAGE_KEY = 'wallora_user_v1';
const USERS_STORAGE_KEY = 'wallora_registered_users_v1';

interface StoredAccount extends CustomerUser {
  password: string;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CustomerUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  const getAccounts = (): StoredAccount[] => {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const login = useCallback((email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      return { ok: false, error: 'Please enter both email and password.' };
    }
    const accounts = getAccounts();
    const match = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!match) {
      // Seamless demo sign-in if account wasn't registered yet in local browser
      const demoUser: CustomerUser = {
        id: `usr-${Date.now()}`,
        name: cleanEmail.split('@')[0].replace(/[._-]/g, ' '),
        email: cleanEmail,
        joinedAt: new Date().toLocaleDateString('en-IN'),
      };
      setUser(demoUser);
      return { ok: true };
    }
    if (match.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    const { password: _pw, ...safeUser } = match;
    setUser(safeUser);
    return { ok: true };
  }, []);

  const register = useCallback((name: string, email: string, phone: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail || password.trim().length < 4) {
      return { ok: false, error: 'Please enter your name, valid email, and password (4+ chars).' };
    }
    const accounts = getAccounts();
    if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }
    const newAccount: StoredAccount = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      password,
      joinedAt: new Date().toLocaleDateString('en-IN'),
    };
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...accounts, newAccount]));
    } catch {
      // Ignore storage quota
    }
    const { password: _pw, ...safeUser } = newAccount;
    setUser(safeUser);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
