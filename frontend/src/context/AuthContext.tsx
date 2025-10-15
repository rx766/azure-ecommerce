import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useMsal } from '@azure/msal-react';
import { loginRequest } from '../config/azure';
import { User } from '../types';
import ApiService from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): JSX.Element {
  const { instance, accounts, inProgress } = useMsal();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = accounts.length > 0 && user !== null;

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (accounts.length > 0) {
          const account = accounts[0];
          const { accessToken } = await instance.acquireTokenSilent({
            ...loginRequest,
            account,
          });

          // Store token for API calls
          localStorage.setItem('authToken', accessToken);

          // Get or create user profile
          try {
            const userProfile = await ApiService.getUser(account.localAccountId);
            setUser(userProfile);
          } catch (error) {
            // User doesn't exist, create new user
            const newUser = await ApiService.createUser({
              email: account.username,
              name: account.name || account.username,
              role: account.username.includes('admin') ? 'admin' : 'consumer',
            });
            setUser(newUser);
          }
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
      } finally {
        setLoading(false);
      }
    };

    if (inProgress === 'none') {
      initializeAuth();
    }
  }, [accounts, instance, inProgress]);

  const login = async (): Promise<void> => {
    try {
      await instance.loginPopup(loginRequest);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = (): void => {
    localStorage.removeItem('authToken');
    setUser(null);
    instance.logoutPopup();
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
