/**
 * ES Module | src/context/AuthContext.jsx
 * Global authentication context. Persists user session in localStorage.
 *
 * Exports:
 * - AuthProvider  — wrap the app to provide auth state everywhere
 * - useAuth()     — hook to access { user, token, login, logout, loading, isAuthenticated, isAdmin }
 *
 * Complex logic:
 * - useEffect on mount: reads sms_user and sms_token from localStorage to restore
 *   session after a page refresh before setting loading = false.
 * - isAdmin: derived boolean — true only when user.role === "admin".
 */

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on first render
  useEffect(() => {
    const savedUser = localStorage.getItem("sms_user");
    const savedToken = localStorage.getItem("sms_token");
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
    setLoading(false);
  }, []);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem("sms_user", JSON.stringify(userData));
    localStorage.setItem("sms_token", authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("sms_user");
    localStorage.removeItem("sms_token");
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      logout,
      loading,
      isAuthenticated: !!token,
      isAdmin: user?.role === "admin",
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
