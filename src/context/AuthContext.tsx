import React, { createContext, useState, useEffect, useContext } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export type AdminUser = {
  email: string;
  name: string;
  role: string;
};

type AuthContextType = {
  user: AdminUser | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
};

// ─── Hardcoded Admin Credentials ─────────────────────────────────────────────

const ADMINS: Array<{ email: string; password: string; name: string; role: string }> = [
  { email: 'admin@jacoh.com', password: 'admin123', name: 'Admin', role: 'admin' },
  { email: 'manager@jacoh.com', password: 'manager123', name: 'Manager', role: 'manager' },
];

const STORAGE_KEY = 'strand_admin';

// ─── Context ──────────────────────────────────────────────────────────────────

export const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => false,
  logout: () => {},
  isAuthenticated: false,
});

// ─── Provider ────────────────────────────────────────────────────────────────

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: AdminUser = JSON.parse(stored);
        setUser(parsed);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const login = (email: string, password: string): boolean => {
    const match = ADMINS.find(
      (a) => a.email === email.trim().toLowerCase() && a.password === password
    );

    if (!match) return false;

    const adminUser: AdminUser = {
      email: match.email,
      name: match.name,
      role: match.role,
    };

    setUser(adminUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser));
    return true;
  };

  const logout = (): void => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: user !== null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
