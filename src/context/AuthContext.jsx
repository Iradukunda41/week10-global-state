import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { sessionEnded } from "../app/actions";

const AuthContext = createContext(null);

// Fake auth: the user lives in Context and is NOT persisted.
export function AuthProvider({ children }) {
  const dispatch = useDispatch();
  const [user, setUser] = useState(null);

  const login = useCallback((name, email) => setUser({ name, email }), []);
  const logout = useCallback(() => {
    setUser(null);
    dispatch(sessionEnded()); // slices reset themselves in extraReducers
  }, [dispatch]);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === null) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
