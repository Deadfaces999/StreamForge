'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient as createBrowserSupabaseClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/lib/stores/auth.store';
import type { Profile } from '@/types/database';

interface UseProfileReturn {
  profile: Profile | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useProfile(): UseProfileReturn {
  const { user, profile: storeProfile, setProfile } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasFetched = useRef(false);

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);

    const supabase = createBrowserSupabaseClient();
    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (fetchError) {
      setError(fetchError.message);
    } else if (data) {
      setProfile(data);
    }
    setIsLoading(false);
  }, [user, setProfile]);

  useEffect(() => {
    if (!user) {
      hasFetched.current = false;
      return;
    }
    if (storeProfile || hasFetched.current) return;
    hasFetched.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchProfile();
  }, [user, storeProfile, fetchProfile]);

  return {
    profile: storeProfile,
    isLoading,
    error,
    refetch: fetchProfile,
  };
}
