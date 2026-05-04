'use client';

import { useAuth } from '@/hooks/useAuth';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Initialize auth state — useAuth subscribes to Supabase auth changes
  useAuth();
  return <>{children}</>;
}
