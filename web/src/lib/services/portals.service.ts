import { createServerSupabaseClient } from '@/lib/supabase';
import type {
  Portal,
  CreatePortalInput,
  ServiceResult,
  ServiceListResult,
} from '@/types/database';

export async function getUserPortals(userId: string): Promise<ServiceListResult<Portal>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('portals')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('position', { ascending: true });
  return { data: data ?? [], error: error?.message ?? null };
}

export async function createPortal(
  userId: string,
  input: CreatePortalInput
): Promise<ServiceResult<Portal>> {
  const supabase = await createServerSupabaseClient();

  // Get current max position
  const { data: existing } = await supabase
    .from('portals')
    .select('position')
    .eq('user_id', userId)
    .order('position', { ascending: false })
    .limit(1);

  const nextPosition = existing && existing.length > 0
    ? (existing[0].position as number) + 1
    : 0;

  const { data, error } = await supabase
    .from('portals')
    .insert({
      ...input,
      user_id: userId,
      position: input.position ?? nextPosition,
    })
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function updatePortalPositions(
  userId: string,
  updates: Array<{ id: string; position: number }>
): Promise<ServiceResult<null>> {
  const supabase = await createServerSupabaseClient();
  const promises = updates.map(({ id, position }) =>
    supabase
      .from('portals')
      .update({ position })
      .eq('id', id)
      .eq('user_id', userId)
  );
  const results = await Promise.all(promises);
  const failed = results.find((r) => r.error);
  return { data: null, error: failed?.error?.message ?? null };
}

export async function deletePortal(
  userId: string,
  portalId: string
): Promise<ServiceResult<null>> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('portals')
    .delete()
    .eq('id', portalId)
    .eq('user_id', userId);
  return { data: null, error: error?.message ?? null };
}

export async function updatePortal(
  userId: string,
  portalId: string,
  input: Partial<Pick<Portal, 'label' | 'color' | 'icon_url' | 'target_id' | 'target_url' | 'is_active'>>
): Promise<ServiceResult<Portal>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('portals')
    .update(input)
    .eq('id', portalId)
    .eq('user_id', userId)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}
