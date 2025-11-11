// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from 'react';
import { login as loginService, getProfile } from '../services/auth';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Initialize from localStorage immediately for instant restore
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        return JSON.parse(storedUser);
      }
    } catch (error) {
      console.error('Error parsing stored user:', error);
      localStorage.removeItem('user');
    }
    return null;
  });
  const [token, setToken] = useState(() => {
    const storedToken = localStorage.getItem('token');
    return storedToken;
  });
  const [loading, setLoading] = useState(() => {
    // Only show loading if we don't have stored auth data
    const hasStoredAuth = localStorage.getItem('token') && localStorage.getItem('user');
    return !hasStoredAuth;
  });

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        // State already initialized from localStorage in useState
        // Just validate token in background
        try {
          const response = await getProfile(storedToken);

          if (response.success && response.data) {
            // Update user data if changed
            const updatedUser = response.data;

            // Only update if data actually changed
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
          } else {
            // Token is invalid, log out
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
          }
        } catch (error) {
          console.error('Error validating token:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        } finally {
          // Always set loading to false after validation
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await loginService(credentials);

      if (response.success && response.token && response.user) {
        // Store token and user data in localStorage
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));

        // Update state
        setToken(response.token);
        setUser(response.user);

        return {
          success: true,
          token: response.token,
          user: response.user
        };
      } else {
        // Clear any existing auth data on failed login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);

        return {
          success: false,
          message: response.message || 'Login failed. Please check your credentials.'
        };
      }
    } catch (error) {
      console.error('Login error:', error);

      // Clear auth data on error
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);

      return {
        success: false,
        message: error.message || 'An unexpected error occurred. Please try again.'
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const refreshUser = async () => {
    if (token) {
      try {
        const response = await getProfile(token);
        if (response.success) {
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data));
        } else {
          // Token expired, log out user
          logout();
        }
      } catch (error) {
        console.error('Error refreshing user:', error);
        // On error, assume token expired
        logout();
      }
    }
  };

  const value = {
    user,
    token,
    login,
    logout,
    refreshUser,
    loading,
    isAuthenticated: !!token && !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};