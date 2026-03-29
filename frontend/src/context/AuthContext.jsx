import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('smartserve_token');
    const savedUser = localStorage.getItem('smartserve_user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await authAPI.login({ email, password });
    const { token: newToken, user: userData } = response.data.data;
    
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('smartserve_token', newToken);
    localStorage.setItem('smartserve_user', JSON.stringify(userData));
    
    return userData;
  };

  const register = async (name, email, password, role) => {
    const response = await authAPI.register({ name, email, password, role });
    const { token: newToken, user: userData } = response.data.data;
    
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('smartserve_token', newToken);
    localStorage.setItem('smartserve_user', JSON.stringify(userData));
    
    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('smartserve_token');
    localStorage.removeItem('smartserve_user');
  };

  const isAuthenticated = !!token;
  const isAdmin = user?.role === 'admin';
  const isEngineer = user?.role === 'engineer';
  const isEmployee = user?.role === 'employee';

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      isAuthenticated,
      isAdmin,
      isEngineer,
      isEmployee
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
