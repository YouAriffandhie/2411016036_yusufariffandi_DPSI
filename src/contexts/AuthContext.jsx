import { createContext, useContext, useState, useCallback } from 'react';
import { getData, initDB } from '../lib/data';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    initDB();
    const raw = sessionStorage.getItem('kasir_session');
    if (raw) {
      try { return JSON.parse(raw); } catch { sessionStorage.removeItem('kasir_session'); }
    }
    return null;
  });

  const login = useCallback((username, password) => {
    const data = getData();
    const found = data.users.find(u => u.username === username && u.password === password);
    if (found) {
      const session = { id: found.id, username: found.username, full_name: found.full_name, role: found.role };
      sessionStorage.setItem('kasir_session', JSON.stringify(session));
      setUser(session);
      return { success: true };
    }
    return { success: false, error: 'Username atau password salah' };
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('kasir_session');
    setUser(null);
  }, []);

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
