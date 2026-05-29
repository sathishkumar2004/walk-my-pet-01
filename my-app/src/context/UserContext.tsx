import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import api from '../config/api';
import { useRouter } from 'expo-router';

type UserProfile = {
  displayName: string;
  phone: string;
  email: string;
  address: string;
  role?: string;
};

type UserContextProps = {
  user: UserProfile | null;
  name: string;
  userName: string;
  loading: boolean;
  fetchProfile: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<boolean>;
  notificationCount: number;
};

const UserContext = createContext<UserContextProps | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasRedirected, setHasRedirected] = useState(false);
  const router = useRouter();
  const notificationCount = 3;

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/profile');
      if (response.data && response.data.success) {
        const u = response.data.user;
        setUser(u);
        
        // Auto-redirect based on user role after profile fetch
        if (!hasRedirected) {
          setHasRedirected(true);
          const targetRoute = u.role === 'admin' ? '/admin' : '/(tabs)/home';
          console.log(`⚡ ${u.role === 'admin' ? 'Admin' : 'User'} role loaded, routing to ${targetRoute}`);
          // Minor delay to ensure navigation context is ready
          setTimeout(() => {
            router.replace(targetRoute as any);
          }, 100);
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    try {
      const response = await api.put('/profile', updates);
      if (response.data && response.data.success) {
        setUser(response.data.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating user profile:', error);
      return false;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        fetchProfile();
      } else {
        setUser(null);
        setHasRedirected(false); // reset tracking on logout
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const userName = user?.displayName || 'Pet Parent';
  const name = user?.displayName || '';

  return (
    <UserContext.Provider value={{ user, name, userName, loading, fetchProfile, updateProfile, notificationCount }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextProps => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
