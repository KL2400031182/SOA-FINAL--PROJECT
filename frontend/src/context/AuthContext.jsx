import React, { createContext, useState, useEffect } from 'react';
import API from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('precision_auto_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      const response = await API.get('/auth/me');
      setUser(response.data);
    } catch (err) {
      console.error('Failed to fetch user:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await API.post('/auth/login', { email, password });
    const { token, id, name, role } = response.data;
    localStorage.setItem('precision_auto_token', token);
    setToken(token);
    setUser({ id, email, name, role });
    return response.data;
  };

  const register = async (name, email, password, phone, role) => {
    const response = await API.post('/auth/register', { name, email, password, phone, role });
    const { token, id } = response.data;
    localStorage.setItem('precision_auto_token', token);
    setToken(token);
    setUser({ id, email, name, role });
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('precision_auto_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
