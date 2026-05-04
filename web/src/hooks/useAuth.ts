'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient as createBrowserSupabaseClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/lib/stores/auth.store';

export function useAuth() {
  const router = useRouter();
  const { user, profile, isLoading, isAuthenticated, setUser, setProfile, setLoading, reset } =
    useAuthStore();

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();

    // Get initial session
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      setUser(currentUser);
      setLoading(false);

      if (currentUser) {
        // Fetch profile
        supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .single()
          .then(({ data }) => {
            if (data) setProfile(data);
          });
      }
    });

    // Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);

      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (data) setProfile(data);
      } else {
        reset();
      }

      if (event === 'SIGNED_OUT') {
        router.push('/');
        router.refresh();
      }

      if (event === 'SIGNED_IN') {
        router.refresh();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router, setUser, setProfile, setLoading, reset]);

  const signOut = async () => {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
  };

  return { user, profile, isLoading, isAuthenticated, signOut };
}
