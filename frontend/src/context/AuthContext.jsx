import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, logoutUser } from '@/api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session dari localStorage saat app pertama dibuka
  useEffect(() => {
    const savedUser  = localStorage.getItem('auth_user');
    const savedToken = localStorage.getItem('auth_token');
    const guestUser  = localStorage.getItem('auth_guest');

    if (savedUser && savedToken) {
      try { setUser(JSON.parse(savedUser)); } catch {
        localStorage.removeItem('auth_user');
        localStorage.removeItem('auth_token');
      }
    } else if (guestUser) {
      try { setUser(JSON.parse(guestUser)); } catch {
        localStorage.removeItem('auth_guest');
      }
    }
    setLoading(false);

    // Dengarkan event force-logout dari axios interceptor (token expired/401)
    const handleForceLogout = () => {
      setUser(null);
      // React Router akan redirect ke /login via ProtectedRoute
    };
    window.addEventListener('auth:force-logout', handleForceLogout);
    return () => window.removeEventListener('auth:force-logout', handleForceLogout);
  }, []);

  const login = async (email, password) => {
    const data = await loginUser(email, password);
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('auth_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('auth_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const loginAsGuest = () => {
    const guest = { id: null, name: 'Tamu', email: null, role: 'guest' };
    localStorage.setItem('auth_guest', JSON.stringify(guest));
    setUser(guest);
  };

  const logout = async () => {
    try { await logoutUser(); } catch {}
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_guest');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        loginAsGuest,
        isGuest: user?.role === 'guest',
        isAdmin: user?.role === 'admin',
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}
