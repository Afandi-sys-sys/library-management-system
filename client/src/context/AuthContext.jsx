import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const TOKEN_KEY = 'openshelf-access-token';
const USER_KEY = 'openshelf-user';

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readUser);

  const value = useMemo(() => ({
    token,
    user,
    isAuthenticated: Boolean(token),
    setSession(session) {
      const nextToken = session?.accessToken;
      if (!nextToken) throw new Error('The server did not return an access token.');
      localStorage.setItem(TOKEN_KEY, nextToken);
      if (session.user) localStorage.setItem(USER_KEY, JSON.stringify(session.user));
      setToken(nextToken);
      setUser(session.user || null);
    },
    logout() {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      setToken(null);
      setUser(null);
    },
  }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
