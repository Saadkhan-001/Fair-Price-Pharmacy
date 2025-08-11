
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useInactivityTimer } from '@/hooks/use-inactivity-timer';
import { LoginScreen } from '@/components/auth/login-screen';
import { LockScreen } from '@/components/auth/lock-screen';

const ACCESS_KEYS = ['LOGIN-FPP-COMP-1', 'LOGIN-FPP-COMP-2', 'LOGIN-FPP-COMP-3'];
const INACTIVITY_TIMEOUT = 10 * 60 * 1000; // 10 minutes

interface AuthContextType {
  isAuthenticated: boolean;
  isLocked: boolean;
  activeKey: string | null;
  login: (key: string) => boolean;
  logout: () => void;
  lock: () => void;
  unlock: (key: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const lock = () => {
    if (isAuthenticated && !isLocked) {
      setIsLocked(true);
    }
  };

  const { resetTimer } = useInactivityTimer(lock, INACTIVITY_TIMEOUT);

  const login = (key: string) => {
    if (ACCESS_KEYS.includes(key)) {
      setIsAuthenticated(true);
      setActiveKey(key);
      setIsLocked(false);
      resetTimer();
      return true;
    }
    return false;
  };

  const unlock = (key: string) => {
    if (key === activeKey) {
      setIsLocked(false);
      resetTimer();
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setActiveKey(null);
    setIsLocked(false);
  };

  const value = { isAuthenticated, isLocked, activeKey, login, logout, lock, unlock };

  return (
    <AuthContext.Provider value={value}>
        {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


export const AuthGuard = ({ children }: { children: ReactNode }) => {
    const { isAuthenticated, isLocked } = useAuth();
  
    if (!isAuthenticated) {
      return <LoginScreen />;
    }
  
    if (isLocked) {
      return (
        <>
          {children}
          <LockScreen />
        </>
      );
    }
  
    return <>{children}</>;
};
