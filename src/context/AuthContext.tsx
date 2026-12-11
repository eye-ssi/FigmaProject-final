import { supabase } from '@/lib/supabase';
import React, { createContext, useState, useEffect, useContext } from 'react';
import { getPortalUsers } from '@/lib/usersService';
import { logActivity } from '@/lib/activityService';

// ─── Types ───────────────────────────────────────────────────────────────────

export type AdminRole = 'owner' | 'staff';

export type AdminUser = {
  email: string;
  name: string;
  role: AdminRole;
};

type AuthContextType = {
  user: AdminUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
};

const STORAGE_KEY = 'strand_admin';

function normalizeRole(role: string): AdminRole {
  if (role === 'owner' || role === 'admin') return 'owner';
  return 'staff';
}

// ─── Context ──────────────────────────────────────────────────────────────────

export const AuthContext = createContext<AuthContextType>({
  user: null,
  login: async () => false,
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
        const parsed = JSON.parse(stored);
        setUser({
          email: parsed.email,
          name: parsed.name,
          role: normalizeRole(parsed.role),
        });
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();

    sessionStorage.removeItem('store_session');
    if (['admin@jacoh.com','manager@jacoh.com'].includes(normalizedEmail)) {
      if (!supabase) throw new Error('Store database unavailable.');
      const {data,error} = await supabase.rpc('portal_sign_in',{login_email:normalizedEmail,login_password:password});
      if (error || !data) throw new Error('Store sign-in failed. Check your credentials.');
      const owner = normalizedEmail === 'admin@jacoh.com';
      const adminUser: AdminUser = {email:normalizedEmail,name:owner ? 'Admin' : 'Manager',role:owner ? 'owner' : 'staff'};
      sessionStorage.setItem('store_session',data);
      setUser(adminUser);
      localStorage.setItem(STORAGE_KEY,JSON.stringify(adminUser));
      return true;
    }
    // Check portal users (Owner & Staff) from usersService
    const portalUsers = getPortalUsers();
    const portalMatch = portalUsers.find(
      (u) =>
        u.email.trim().toLowerCase() === normalizedEmail &&
        u.password === password
    );

    if (portalMatch) {
      if (portalMatch.status === 'Inactive') {
        return false;
      }
      const adminUser: AdminUser = {
        email: portalMatch.email,
        name: portalMatch.name,
        role: normalizeRole(portalMatch.role),
      };
      setUser(adminUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser));
      logActivity({
        module: 'Login',
        action: 'Signed in to portal',
        result: 'Success',
        person: adminUser.name,
        role: adminUser.role === 'owner' ? 'Owner' : 'Staff',
      });
      return true;
    }

    return false;
  };

  const logout = (): void => {
    const token = sessionStorage.getItem('store_session');
    sessionStorage.removeItem('store_session');
    if (token && supabase) void Promise.resolve(supabase.rpc('portal_sign_out',{token})).catch(() => {});
    if (user) {
      logActivity({
        module: 'Login',
        action: 'Signed out of portal',
        result: 'Success',
        person: user.name,
        role: user.role === 'owner' ? 'Owner' : 'Staff',
      });
    }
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

// ─── Hook ────────────────────────────────────────────────────────────────────

export const useAuth = (): AuthContextType => {
  return useContext(AuthContext);
};
