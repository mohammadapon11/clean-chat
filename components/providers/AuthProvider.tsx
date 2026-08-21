'use client';

import React, { createContext, useContext, useEffect, useCallback, useMemo, useSyncExternalStore } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/api/auth.service';
import { setOnUnauthorizedCallback } from '@/services/api/client';
import { QUERY_KEYS, STORAGE_KEYS } from '@/lib/constants';
import { storage } from '@/lib/storage';
import { AuthResponse, LoginCredentials, User } from '@/types/auth.types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Storage event bus for within-tab and cross-tab token synchronization
const storageListeners = new Set<() => void>();

function subscribeToAuthToken(callback: () => void) {
  storageListeners.add(callback);

  const handleStorageEvent = (e: StorageEvent) => {
    if (e.key === STORAGE_KEYS.AUTH_TOKEN || e.key === null) {
      callback();
    }
  };

  window.addEventListener('storage', handleStorageEvent);

  return () => {
    storageListeners.delete(callback);
    window.removeEventListener('storage', handleStorageEvent);
  };
}

function notifyTokenChange() {
  storageListeners.forEach((listener) => listener());
}

function getStoredTokenSnapshot(): string | null {
  return storage.get(STORAGE_KEYS.AUTH_TOKEN);
}

function getServerSnapshot(): string | null {
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const token = useSyncExternalStore(
    subscribeToAuthToken,
    getStoredTokenSnapshot,
    getServerSnapshot
  );

  const {
    data: currentUser,
    isLoading: isUserLoading,
  } = useQuery({
    queryKey: QUERY_KEYS.AUTH.ME,
    queryFn: () => authService.getCurrentUser(),
    enabled: !!token,
    staleTime: Infinity,
    retry: false,
  });

  const logout = useCallback(() => {
    storage.remove(STORAGE_KEYS.AUTH_TOKEN);
    notifyTokenChange();
    queryClient.setQueryData(QUERY_KEYS.AUTH.ME, null);
    queryClient.clear();
  }, [queryClient]);

  // Hook 401 unauthorized interceptor to auto-logout
  useEffect(() => {
    setOnUnauthorizedCallback(() => {
      logout();
    });
    return () => {
      setOnUnauthorizedCallback(null);
    };
  }, [logout]);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthResponse> => {
      const response = await authService.login(credentials);
      storage.set(STORAGE_KEYS.AUTH_TOKEN, response.token);
      notifyTokenChange();
      queryClient.setQueryData(QUERY_KEYS.AUTH.ME, response.user);
      return response;
    },
    [queryClient]
  );

  const isLoading = !!token && isUserLoading;
  const user = currentUser ?? null;
  const isAuthenticated = !!token && !!user;

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated,
      login,
      logout,
    }),
    [user, token, isLoading, isAuthenticated, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
