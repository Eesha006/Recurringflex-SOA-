import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { tokenStore } from '../api/client.js';
import { userApi } from '../api/services.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(tokenStore.get());
  const [user, setUser] = useState(tokenStore.getUser());

  // The API client fires this when ANY request comes back 401 (expired/invalid token)
  useEffect(() => {
    const onUnauthorized = () => { setToken(null); setUser(null); };
    window.addEventListener('rf-unauthorized', onUnauthorized);
    return () => window.removeEventListener('rf-unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await userApi.login({ email, password });   // real POST /api/users/login
    const profile = { userId: res.userId, email: res.email, name: res.name };
    tokenStore.set(res.token);
    tokenStore.setUser(profile);
    setToken(res.token);
    setUser(profile);
    console.log("LOGIN SUCCESS:", res);
console.log("TOKEN:", tokenStore.get());
console.log("USER:", tokenStore.getUser());

    return res;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated: Boolean(token), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
