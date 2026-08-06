// context/AuthContext.jsx
// Holds the logged-in user's info in memory and exposes it to every
// component via useAuth(), rather than passing it down through props
// manually at every level ("prop drilling"). The JWT itself is persisted
// to localStorage so a page refresh doesn't log the user out.

import { createContext, useContext, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('fittrack_user');
    return stored ? JSON.parse(stored) : null;
  });

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('fittrack_token', data.token);
    localStorage.setItem('fittrack_user', JSON.stringify(data.user));
    setUser(data.user);
  }

  async function register(name, email, password, role) {
    const { data } = await api.post('/auth/register', { name, email, password, role });
    localStorage.setItem('fittrack_token', data.token);
    localStorage.setItem('fittrack_user', JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('fittrack_token');
    localStorage.removeItem('fittrack_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
