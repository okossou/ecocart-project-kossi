import { createContext, useContext, useEffect, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);     // { id, name, email, role }
  const [token, setToken] = useState(null);  // jwt
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = authService.getStoredAuth();
    if (saved?.token && saved?.user) {
      setToken(saved.token);
      setUser(saved.user);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    setUser(res.user);
    setToken(res.token);
    authService.storeAuth(res);
  };

  const register = async (name, email, password) => {
    const res = await authService.register(name, email, password);
    setUser(res.user);
    setToken(res.token);
    authService.storeAuth(res);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    authService.clearAuth();
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
