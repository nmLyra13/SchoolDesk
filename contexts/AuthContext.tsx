import { createContext, useContext, useState, ReactNode } from 'react';
import db from '../services/database';

interface AuthContextProps {
  user: string | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextProps>({} as AuthContextProps);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(null);

  function login(username: string, password: string): boolean {
    const result = db.getFirstSync<{ id: number }>(
      'SELECT id FROM users WHERE username = ? AND password = ?',
      [username, password]
    );
    if (result) {
      setUser(username);
      return true;
    }
    return false;
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}