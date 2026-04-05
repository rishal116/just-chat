'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { userService } from '@/services/user.service';
import { e2ee } from '@/utils/crypto';

interface User {
  id: string;
  username: string;
  email: string;
  publicKey?: string;
}

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  privateKey: any | null; // JWK format
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [privateKey, setPrivateKey] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const initKeys = async (currentUser: User) => {
    try {
        const stored = localStorage.getItem(`just_chat_keys_${currentUser.id}`);
        if (stored) {
            const keys = JSON.parse(stored);
            setPrivateKey(keys.privateKey);
            
            // Check if server needs public key
            if (!currentUser.publicKey || currentUser.publicKey !== keys.publicKey) {
                await userService.updatePublicKey(keys.publicKey);
            }
        } else {
            console.log('Generating new quantum signal keys...');
            const newKeys = await e2ee.generateKeyPair();
            localStorage.setItem(`just_chat_keys_${currentUser.id}`, JSON.stringify(newKeys));
            setPrivateKey(newKeys.privateKey);
            await userService.updatePublicKey(newKeys.publicKey);
        }
    } catch (err) {
        console.error('Failed to initialize signal locking keys', err);
    }
  };

  const refreshUser = async () => {
    try {
      const data = await authService.getMe();
      if (data.user) {
        const mappedUser = { ...data.user, id: data.user?.id || data.user?._id };
        setUser(mappedUser);
        await initKeys(mappedUser);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = (newUser: User) => {
    setUser(newUser);
    initKeys(newUser);
    router.push('/home');
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout failed', err);
    } finally {
      setUser(null);
      setPrivateKey(null);
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, refreshUser, privateKey }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
