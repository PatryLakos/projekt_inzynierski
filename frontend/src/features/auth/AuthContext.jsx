import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { login as apiLogin } from "../../api/auth";
import { http } from "../../api/client";

const AuthContext = createContext({
  user: null,
  token: null,
  loginWithCredentials: async (_cred) => {},
  setSession: (_token, _user) => {},
  logout: () => {},
  isAuthenticated: false,
  isAdmin: false,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // initialize from localStorage
  useEffect(() => {
    try {
      const t = localStorage.getItem("token");
      const uRaw = localStorage.getItem("user");
      const u = uRaw ? JSON.parse(uRaw) : null;
      if (t && u) {
        setToken(t);
        setUser(u);
        http.defaults.headers.common["Authorization"] = `Bearer ${t}`;
      }
    } catch {}
  }, []);

  const setSession = useCallback((t, u) => {
    setToken(t);
    setUser(u);
    if (t) {
      localStorage.setItem("token", t);
      http.defaults.headers.common["Authorization"] = `Bearer ${t}`;
    } else {
      localStorage.removeItem("token");
      delete http.defaults.headers.common["Authorization"];
    }
    if (u) {
      localStorage.setItem("user", JSON.stringify(u));
    } else {
      localStorage.removeItem("user");
    }
  }, []);

  const loginWithCredentials = useCallback(async ({ email, password }) => {
    const { token: t, user: u } = await apiLogin({ email, password });
    setSession(t, u);
    return { token: t, user: u };
  }, [setSession]);

  const logout = useCallback(() => {
    setSession(null, null);
  }, [setSession]);

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!token;
  const value = useMemo(
    () => ({ user, token, loginWithCredentials, setSession, logout, isAuthenticated, isAdmin }),
    [user, token, isAuthenticated, isAdmin, loginWithCredentials, setSession, logout]
  );

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
