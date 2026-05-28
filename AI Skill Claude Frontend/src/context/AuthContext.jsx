import { createContext, useContext, useEffect, useState } from 'react';
import { AuthAPI } from '../services/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem('ai_skill_claude_user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    const { data } = await AuthAPI.login({ email, password });
    const { user: u, token } = data.data;
    localStorage.setItem('ai_skill_claude_token', token);
    localStorage.setItem('ai_skill_claude_user', JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('ai_skill_claude_token');
    localStorage.removeItem('ai_skill_claude_user');
    setUser(null);
  };

  useEffect(() => {
    const token = localStorage.getItem('ai_skill_claude_token');
    if (token && !user) {
      setLoading(true);
      AuthAPI.profile()
        .then(({ data }) => {
          setUser(data.data);
          localStorage.setItem('ai_skill_claude_user', JSON.stringify(data.data));
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
