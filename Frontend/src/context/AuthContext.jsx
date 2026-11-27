import React, { createContext, useContext, useState, useEffect } from 'react';
import { currentUser as defaultUser } from '../data/mockData.js';
import { apiService } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('alignprep_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return defaultUser;
      }
    }
    return defaultUser;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const savedToken = localStorage.getItem('alignprep_token');
    return Boolean(savedToken);
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Validate existing session on mount with real backend
  useEffect(() => {
    const verifySession = async () => {
      const savedToken = localStorage.getItem('alignprep_token');
      if (!savedToken) {
        setIsInitializing(false);
        return;
      }

      try {
        const response = await apiService.getMe();
        if (response?.user) {
          setUser(response.user);
          setIsAuthenticated(true);
          localStorage.setItem('alignprep_user', JSON.stringify(response.user));
        }
      } catch (err) {
        // If server returns 401, token is invalid/expired
        if (err.response?.status === 401) {
          console.warn('Session expired or invalid, logging out');
          localStorage.removeItem('alignprep_token');
          localStorage.removeItem('alignprep_user');
          setUser(null);
          setIsAuthenticated(false);
        } else {
          // If server is temporarily unreachable, preserve offline user state
          console.warn('Backend server currently unreachable, maintaining local session');
        }
      } finally {
        setIsInitializing(false);
      }
    };

    verifySession();
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const data = await apiService.login(email, password);

      if (data.token && data.user) {
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem('alignprep_token', data.token);
        localStorage.setItem('alignprep_user', JSON.stringify(data.user));
        return { success: true, user: data.user };
      }

      throw new Error(data.message || 'Login failed');
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Invalid email or password';
      const error = new Error(message);
      error.response = err.response;
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name, email, password, targetCompany = '', targetRole = '') => {
    setIsLoading(true);
    try {
      const data = await apiService.register(name, email, password, targetCompany, targetRole);

      if (data.token && data.user) {
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem('alignprep_token', data.token);
        localStorage.setItem('alignprep_user', JSON.stringify(data.user));
        return { success: true, user: data.user };
      }

      throw new Error(data.message || 'Registration failed');
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Registration failed';
      const error = new Error(message);
      error.response = err.response;
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('alignprep_token');
    localStorage.removeItem('alignprep_user');
  };

  const updateUser = (updates) => {
    setUser((prev) => {
      const updated = { ...(prev || {}), ...updates };
      localStorage.setItem('alignprep_user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        isInitializing,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
