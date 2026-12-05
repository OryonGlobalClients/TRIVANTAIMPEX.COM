import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../config/api';

const AuthContext = createContext(null);

const DEFAULT_CREDENTIALS = {
  username: 'trivanta',
  password: 'trivanta@2026'
};

const AUTH_STORAGE_KEY = 'trivanta_admin_session';
const PWD_STORAGE_KEY = 'trivanta_admin_pwd';

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistSession = (sessionToken, userObj) => {
    const sessionData = {
      token: sessionToken,
      username: userObj.username,
      name: userObj.name || 'Trivanta Administrator',
      role: userObj.role || 'Super Administrator',
      loginTime: userObj.loginTime || new Date().toISOString()
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionData));
    setToken(sessionToken);
    setIsAuthenticated(true);
    setAdminUser({
      username: sessionData.username,
      name: sessionData.name,
      role: sessionData.role,
      loginTime: sessionData.loginTime
    });
  };

  // Check existing session on mount and verify against backend if available
  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const session = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!session) {
          if (active) setLoading(false);
          return;
        }
        const parsed = JSON.parse(session);
        if (!parsed || !parsed.token) {
          if (active) setLoading(false);
          return;
        }

        // Verify token with MongoDB backend if reachable
        try {
          const res = await fetch(`${API_BASE_URL}/api/admin/me`, {
            headers: { Authorization: `Bearer ${parsed.token}` }
          });
          if (res.ok) {
            const me = await res.json();
            if (active) {
              persistSession(parsed.token, {
                username: me.username,
                name: me.name,
                role: me.role,
                loginTime: parsed.loginTime
              });
            }
            return;
          }
          if (res.status === 401) {
            localStorage.removeItem(AUTH_STORAGE_KEY);
            if (active) {
              setIsAuthenticated(false);
              setAdminUser(null);
              setToken(null);
            }
            return;
          }
        } catch {
          // Backend unreachable; keep local fallback session if valid
        }

        if (active && parsed.username) {
          persistSession(parsed.token, parsed);
        }
      } catch (err) {
        console.error('Failed to parse auth session:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const authHeaders = useCallback(() => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [token]);

  const login = async (username, password) => {
    const trimmedUser = (username || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();

    if (!trimmedUser || !trimmedPass) {
      return { success: false, error: 'Login ID and Password are required.' };
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmedUser, password: trimmedPass })
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok && data.token) {
        persistSession(data.token, data.user);
        return { success: true };
      }

      if (res.status === 404) {
        return {
          success: false,
          error: 'Backend /api/admin/login route not found (404). Please restart backend/server.js.'
        };
      }

      return {
        success: false,
        error: data.error || 'Invalid Login ID or Password. Please check your credentials.'
      };
    } catch (err) {
      // Offline fallback if backend is not running
      console.warn('Backend login unavailable, checking offline fallback:', err.message);
      const currentPassword = localStorage.getItem(PWD_STORAGE_KEY) || DEFAULT_CREDENTIALS.password;
      if (trimmedUser === DEFAULT_CREDENTIALS.username && trimmedPass === currentPassword) {
        const offlineToken = 'offline_' + Date.now().toString(36);
        persistSession(offlineToken, {
          username: DEFAULT_CREDENTIALS.username,
          name: 'Trivanta Administrator',
          role: 'Super Administrator',
          loginTime: new Date().toISOString()
        });
        return { success: true };
      }
      return {
        success: false,
        error: 'Cannot reach backend server or invalid credentials.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setToken(null);
    setIsAuthenticated(false);
    setAdminUser(null);
  };

  const updateCredentials = async (currentPassword, newUsername, newPassword) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/credentials`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        },
        body: JSON.stringify({ currentPassword, newUsername, newPassword })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        persistSession(data.token, data.user);
        return { success: true, message: data.message || 'Credentials updated in MongoDB.' };
      }
      return { success: false, error: data.error || 'Failed to update credentials.' };
    } catch (err) {
      return { success: false, error: 'Backend server unavailable: ' + err.message };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters long.' };
    }
    return updateCredentials(currentPassword, '', newPassword);
  };

  const resetPasswordToDefault = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/reset-credentials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        localStorage.removeItem(PWD_STORAGE_KEY);
        persistSession(data.token, data.user);
        return { success: true, message: data.message || 'Credentials reset to default in database.' };
      }
      return { success: false, error: data.error || 'Failed to reset credentials.' };
    } catch (err) {
      return { success: false, error: 'Backend server unavailable: ' + err.message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        adminUser,
        token,
        authHeaders,
        loading,
        login,
        logout,
        changePassword,
        updateCredentials,
        resetPasswordToDefault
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
