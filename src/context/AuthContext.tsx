import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getStylists } from '../data/store';
import { getSettings } from '../data/settings';

export type UserRole = 'admin' | 'member' | null;

interface AuthContextType {
  isAuthenticated: boolean;
  role: UserRole;
  memberId: string | null;
  memberName: string | null;
  login: (username: string, password: string, mode: 'admin' | 'member') => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>(null);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string | null>(null);

  useEffect(() => {
    const authData = localStorage.getItem('lumiere_auth');
    if (authData) {
      try {
        const data = JSON.parse(authData);
        setIsAuthenticated(true);
        setRole(data.role);
        setMemberId(data.memberId || null);
        setMemberName(data.memberName || null);
      } catch { localStorage.removeItem('lumiere_auth'); }
    }
  }, []);

  const login = (username: string, password: string, mode: 'admin' | 'member'): boolean => {
    if (mode === 'admin') {
      const settings = getSettings();
      if (username === settings.adminUsername && password === settings.adminPassword) {
        const data = { role: 'admin' as const, memberId: null, memberName: null };
        localStorage.setItem('lumiere_auth', JSON.stringify(data));
        setIsAuthenticated(true); setRole('admin'); setMemberId(null); setMemberName(null);
        return true;
      }
      return false;
    }

    const stylists = getStylists();
    const stylist = stylists.find(s => s.name.toLowerCase() === username.toLowerCase() && s.password === password);
    if (stylist) {
      const data = { role: 'member' as const, memberId: stylist.id, memberName: stylist.name };
      localStorage.setItem('lumiere_auth', JSON.stringify(data));
      setIsAuthenticated(true); setRole('member'); setMemberId(stylist.id); setMemberName(stylist.name);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('lumiere_auth');
    setIsAuthenticated(false); setRole(null); setMemberId(null); setMemberName(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, role, memberId, memberName, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
