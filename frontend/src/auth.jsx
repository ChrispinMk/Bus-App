import { createContext, useContext, useEffect, useState } from 'react';
import { api, token } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!token.get());

  useEffect(() => {
    if (token.get()) {
      api('/auth/me').then(setUser).catch(() => token.set(null)).finally(() => setReady(true));
    }
    const expire = () => { token.set(null); setUser(null); };
    window.addEventListener('session-expired', expire);
    return () => window.removeEventListener('session-expired', expire);
  }, []);

  async function enter(path, body) {
    const data = await api(path, { method: 'POST', body });
    token.set(data.token);
    setUser(data.user);
  }
  async function logout() {
    try { await api('/auth/logout', { method: 'POST' }); } finally { token.set(null); setUser(null); }
  }

  if (!ready) return <p className="p-8 text-center">Chargement…</p>;
  return (
    <AuthContext.Provider value={{ user, login: (b) => enter('/auth/login', b), register: (b) => enter('/auth/register', b), logout }}>
      {children}
    </AuthContext.Provider>
  );
}
