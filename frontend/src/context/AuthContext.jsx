import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

const clearStoredSession = () => {
  localStorage.removeItem('jansamvad_user');
  localStorage.removeItem('jansamvad_jwt');
};

const profileToUser = (profile) => ({
  email: profile.email,
  role: profile.role,
  name: profile.email.split('@')[0].toUpperCase(),
  department: profile.role === 'admin' ? 'Central Administration' : 'Field Operations'
});

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('jansamvad_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      clearStoredSession();
      return null;
    }
  });
  const [jwtToken, setJwtToken] = useState(() => localStorage.getItem('jansamvad_jwt'));
  const [loadingProfile, setLoadingProfile] = useState(Boolean(jwtToken && !currentUser));

  const logout = () => {
    setCurrentUser(null);
    setJwtToken(null);
    clearStoredSession();
  };

  useEffect(() => {
    if (!jwtToken || currentUser) return;
    authAPI.getProfile()
      .then((response) => {
        const user = profileToUser(response.data);
        setCurrentUser(user);
        localStorage.setItem('jansamvad_user', JSON.stringify(user));
      })
      .catch(logout)
      .finally(() => setLoadingProfile(false));
  }, [jwtToken, currentUser]);

  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    const token = response.data?.access_token;
    if (!token) throw new Error('The backend did not return an access token.');
    localStorage.setItem('jansamvad_jwt', token);
    setJwtToken(token);
    const profileResponse = await authAPI.getProfile();
    const user = profileToUser(profileResponse.data);
    setCurrentUser(user);
    localStorage.setItem('jansamvad_user', JSON.stringify(user));
    return user;
  };

  const register = async (userData) => (await authAPI.register(userData)).data;

  return <AuthContext.Provider value={{ user: currentUser, role: currentUser?.role || 'Guest', isAuthenticated: Boolean(jwtToken && currentUser), loadingProfile, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
