import React, { createContext, useEffect, useMemo, useState, useCallback } from 'react';
import api from '../api/client.js';
import toast from 'react-hot-toast';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ft_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('ft_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('ft_token', data.token);
    localStorage.setItem('ft_user', JSON.stringify(data.user));
    toast.success(`Welcome back, ${data.user.name}!`);
  }, []);

  const register = useCallback(async (payload) => {
    await api.post('/auth/register', payload);
    toast.success('Registered! Please log in.');
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('ft_token');
    localStorage.removeItem('ft_user');
  }, []);

  // hydrate /auth/me
  useEffect(() => {
    const hydrate = async () => {
      try {
        if (token && !user) {
          const { data } = await api.get('/auth/me');
          setUser(data.user);
          localStorage.setItem('ft_user', JSON.stringify(data.user));
        }
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };
    hydrate();
  }, [token, user, logout]);

  const value = useMemo(() => ({ token, user, loading, login, register, logout }), [token, user, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
