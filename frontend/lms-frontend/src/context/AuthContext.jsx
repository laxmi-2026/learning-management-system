import { createContext, useContext, useState } from 'react';

// Context object — shares state without prop drilling
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // On page refresh, read user from localStorage so login persists
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  // Called after successful login — saves token and user info
  const login = (userData) => {
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  // Called on logout — clears everything
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const isAdmin = () => user?.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook so any component can call useAuth() instead of useContext(AuthContext)
export function useAuth() {
  return useContext(AuthContext);
}