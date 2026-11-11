import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const DEFAULT_CREDENTIALS = {
  username: 'trivantaimpex',
  password: '12345678'
};

const AUTH_STORAGE_KEY = 'trivanta_admin_session';
const PWD_STORAGE_KEY = 'trivanta_admin_pwd';

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing session on mount
  useEffect(() => {
    try {
      const session = localStorage.getItem(AUTH_STORAGE_KEY);
      if (session) {
        const parsed = JSON.parse(session);
        // Valid session
        if (parsed && parsed.token && parsed.username === DEFAULT_CREDENTIALS.username) {
          setIsAuthenticated(true);
          setAdminUser({
            username: parsed.username,
            name: 'Trivanta Administrator',
            role: 'Super Administrator',
            loginTime: parsed.loginTime
          });
        }
      }
    } catch (err) {
      console.error('Failed to parse auth session:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (username, password) => {
    const currentPassword = localStorage.getItem(PWD_STORAGE_KEY) || DEFAULT_CREDENTIALS.password;

    const trimmedUser = (username || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();

    if (trimmedUser === DEFAULT_CREDENTIALS.username.toLowerCase() && trimmedPass === currentPassword) {
      const sessionData = {
        token: 'auth_' + Math.random().toString(36).substring(2) + Date.now().toString(36),
        username: DEFAULT_CREDENTIALS.username,
        loginTime: new Date().toISOString()
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionData));
      setIsAuthenticated(true);
      setAdminUser({
        username: DEFAULT_CREDENTIALS.username,
        name: 'Trivanta Administrator',
        role: 'Super Administrator',
        loginTime: sessionData.loginTime
      });
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid Login ID or Password. Please check your credentials.'
    };
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(false);
    setAdminUser(null);
  };

  const changePassword = (currentPassword, newPassword) => {
    const storedPassword = localStorage.getItem(PWD_STORAGE_KEY) || DEFAULT_CREDENTIALS.password;
    if (currentPassword !== storedPassword) {
      return { success: false, error: 'Current password does not match.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters long.' };
    }
    localStorage.setItem(PWD_STORAGE_KEY, newPassword);
    return { success: true, message: 'Password changed successfully.' };
  };

  const resetPasswordToDefault = () => {
    localStorage.removeItem(PWD_STORAGE_KEY);
    return { success: true, message: 'Password reset to factory default (12345678).' };
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        adminUser,
        loading,
        login,
        logout,
        changePassword,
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
