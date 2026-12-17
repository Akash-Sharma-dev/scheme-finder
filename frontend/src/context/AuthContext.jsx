import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, tokenStore } from "../api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const [notice, setNotice] = useState("");

  // On first load, check that a saved token is still valid.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .me()
      .then((d) => setUser(d.user))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  // api.js fires this event when the server rejects the token.
  useEffect(() => {
    const onExpired = (e) => {
      setUser(null);
      setNotice(e.detail || "Session expired, please login again");
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const finish = useCallback((data) => {
    tokenStore.set(data.token);
    setUser(data.user);
    setNotice("");
  }, []);

  const login = useCallback(async (form) => finish(await api.login(form)), [finish]);
  const register = useCallback(async (form) => finish(await api.register(form)), [finish]);
  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setNotice("");
  }, []);

  const value = useMemo(
    () => ({ user, loading, notice, clearNotice: () => setNotice(""), login, register, logout }),
    [user, loading, notice, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
