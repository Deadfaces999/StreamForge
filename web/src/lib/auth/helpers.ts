import { createServerSupabaseClient } from '@/lib/supabase';
import { getCurrentProfile } from '@/lib/services/profiles.service';
import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import type { Profile } from '@/types/database';

export async function getUser(): Promise<User | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getProfile(): Promise<Profile | null> {
  const result = await getCurrentProfile();
  return result.data;
}

export async function requireAuth(): Promise<User> {
  const user = await getUser();
  if (!user) {
    redirect('/auth/login');
  }
  return user;
}

export async function requireCreator(): Promise<Profile> {
  const result = await getCurrentProfile();
  if (!result.data) {
    redirect('/auth/login');
  }
  if (result.data.role !== 'creator' && result.data.role !== 'admin') {
    redirect('/onboarding?upgrade=creator');
  }
  return result.data;
}
