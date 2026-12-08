import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import api, { setActiveAcademyId } from "../lib/api.js";

const AuthContext = createContext(null);

/**
 * Holds the server session: user, academy and subscription.
 * The server is the source of truth; this only mirrors /api/me.
 */
export function AuthProvider({ children }) {
  const [session, storeSession] = useState(null);
  const [status, setStatus] = useState("loading");
  const [bootError, setBootError] = useState(null);
  const sessionRequest = useRef(0);
  const setSession = useCallback((data) => {
    setActiveAcademyId(data?.user?.role === "student" ? data.user.academyId : null);
    storeSession(data);
  }, []);

  const loadSession = useCallback(async ({ silent = false } = {}) => {
    const request = ++sessionRequest.current;
    if (!silent) setStatus("loading");
    let lastError = null;

    // Bounded retries for the initial safe read: the API may still be
    // connecting to MongoDB when the frontend starts.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        if (request !== sessionRequest.current) return null;
        const data = await api.get("/me");
        if (request !== sessionRequest.current) return null;
        setSession(data);
        setStatus("ready");
        setBootError(null);
        return data;
      } catch (error) {
        if (request !== sessionRequest.current) return null;
        lastError = error;
        if (error.status === 401) {
          setSession(null);
          setStatus("ready");
          setBootError(null);
          return null;
        }
        const retryable = error.status === 0 || error.status >= 500;
        if (!retryable || attempt === 2) break;
        await new Promise((resolve) => window.setTimeout(resolve, 900 * (attempt + 1)));
      }
    }

    setBootError(lastError);
    setStatus("error");
    return null;
  }, [setSession]);

  useEffect(() => {
    loadSession();
    return () => { sessionRequest.current += 1; };
  }, [loadSession]);

  useEffect(() => {
    const onUnauthorized = () => {
      sessionRequest.current += 1;
      setSession(null);
      setStatus("ready");
    };
    window.addEventListener("zavlea:unauthorized", onUnauthorized);
    return () => window.removeEventListener("zavlea:unauthorized", onUnauthorized);
  }, [setSession]);

  const acceptSession = useCallback((data) => {
    sessionRequest.current += 1;
    setSession(data);
    setStatus("ready");
    setBootError(null);
    return data;
  }, [setSession]);

  const login = useCallback(async (email, password, academySlug) =>
    acceptSession(await api.post("/auth/login", { email, password, academySlug })),
  [acceptSession]);

  const switchAcademy = useCallback(async (academySlug) =>
    acceptSession(await api.post("/student/academies/switch", { academySlug })),
  [acceptSession]);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout", {});
    } finally {
      sessionRequest.current += 1;
      setSession(null);
    }
  }, [setSession]);

  const refresh = useCallback(() => loadSession({ silent: true }), [loadSession]);

  const user = session?.user || null;
  const academy = session?.academy || null;
  const subscription = session?.subscription || null;

  const value = useMemo(
    () => ({
      session,
      user,
      academy,
      subscription,
      status,
      bootError,
      login,
      switchAcademy,
      logout,
      refresh,
      setSession,
      isAuthenticated: Boolean(user),
      role: user?.role || null,
    }),
    [session, user, academy, subscription, status, bootError, login, switchAcademy, logout, refresh, setSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
