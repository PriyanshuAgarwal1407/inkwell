// Auth Context - Inkwell Blog
// Priyanshu Agarwal (Roll No: 28240156)

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  login as apiLogin,
  register as apiRegister,
  getMe,
  updateProfile as apiUpdateProfile,
} from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  const persistUser = (nextUser, nextToken) => {
    setUser(nextUser);
    if (nextToken) {
      setToken(nextToken);
      localStorage.setItem('token', nextToken);
    }
    localStorage.setItem('user', JSON.stringify(nextUser));
  };

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('inkwell:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('inkwell:unauthorized', handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    const loadUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const data = await getMe();
          if (data.success && data.user) {
            persistUser(data.user, storedToken);
          } else {
            logout();
          }
        } catch {
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [logout]);

  const login = async (email, password) => {
    const data = await apiLogin({ email, password });
    if (data.success && data.token) {
      persistUser(data.user, data.token);
    }
    return data;
  };

  const register = async (name, email, password) => {
    const data = await apiRegister({ name, email, password });
    if (data.success && data.token) {
      persistUser(data.user, data.token);
    }
    return data;
  };

  const updateProfile = async (profileData) => {
    const data = await apiUpdateProfile(profileData);
    if (data.success && data.user) {
      persistUser(data.user);
    }
    return data;
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    updateProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
