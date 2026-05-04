import { createServerSupabaseClient } from '@/lib/supabase';
import type {
  Profile,
  UpdateProfileInput,
  ServiceResult,
} from '@/types/database';

export async function getProfileById(id: string): Promise<ServiceResult<Profile>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function getProfileByUsername(username: string): Promise<ServiceResult<Profile>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function updateProfile(
  id: string,
  input: UpdateProfileInput
): Promise<ServiceResult<Profile>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function isUsernameAvailable(username: string): Promise<boolean> {
  const supabase = await createServerSupabaseClient();
  const { count } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('username', username);
  return (count ?? 0) === 0;
}

export async function getCurrentProfile(): Promise<ServiceResult<Profile>> {
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { data: null, error: 'Not authenticated' };
  return getProfileById(user.id);
}
