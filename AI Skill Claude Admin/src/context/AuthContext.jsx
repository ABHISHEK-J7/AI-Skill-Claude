import { createContext, useContext, useEffect, useState } from 'react';
import { AuthAPI } from '../services/endpoints';

const AuthContext = createContext(null);
const TOK = 'ai_skill_claude_admin_token';
const USR = 'ai_skill_claude_admin_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { const u = localStorage.getItem(USR); return u ? JSON.parse(u) : null; } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    const { data } = await AuthAPI.login({ email, password });
    if (data.data.user.role !== 'admin') {
      throw new Error('Only admin accounts can sign in here.');
    }
    localStorage.setItem(TOK, data.data.token);
    localStorage.setItem(USR, JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };
  const logout = () => {
    localStorage.removeItem(TOK);
    localStorage.removeItem(USR);
    setUser(null);
  };

  useEffect(() => {
    const t = localStorage.getItem(TOK);
    if (t && !user) {
      setLoading(true);
      AuthAPI.profile()
        .then(({ data }) => {
          if (data.data.role !== 'admin') return logout();
          setUser(data.data);
          localStorage.setItem(USR, JSON.stringify(data.data));
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
