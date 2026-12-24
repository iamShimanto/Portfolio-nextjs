'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getProfile } from '@/app/services/auth.service';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Public pages: only probe the session when a login hint cookie exists,
    // so logged-out visitors don't trigger a 401 console error.
    const hasHint = document.cookie.split('; ').some((c) => c.startsWith('auth_hint='));
    const needsAuth = pathname?.startsWith('/admin') || pathname?.startsWith('/login');
    if (!hasHint && !needsAuth) {
      setLoading(false);
      return;
    }
    const checkAuth = async () => {
      try {
        const data = await getProfile();
        if (data?.success) {
          setUser(data.data);
        } else {
          setUser(null);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [pathname]);

  return (
    <AuthContext.Provider value={{ user, loading, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
