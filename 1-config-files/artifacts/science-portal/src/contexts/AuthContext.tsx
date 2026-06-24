import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import apiClient from "@/lib/api-client";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export type Role = "student" | "faculty" | "employee" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  profile?: any;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'));

  // Fetch current user if token exists
  const { data: user = null, isLoading, error } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      if (!token) return null;
      try {
        const userData = await apiClient.get('/api/auth/me');
        return userData;
      } catch (err) {
        localStorage.removeItem('auth_token');
        setToken(null);
        return null;
      }
    },
    enabled: !!token,
    retry: false,
  });

  const login = async (identifier: string, password: string) => {
    const data = await apiClient.post('/api/auth/login', { identifier, password });
    localStorage.setItem('auth_token', data.token);
    setToken(data.token);
    queryClient.setQueryData(['auth', 'me'], data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      if (token) await apiClient.post('/api/auth/logout');
    } catch(e) {
      console.error(e);
    } finally {
      localStorage.removeItem('auth_token');
      setToken(null);
      queryClient.setQueryData(['auth', 'me'], null);
      queryClient.clear();
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
