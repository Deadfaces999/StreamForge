import { createServerSupabaseClient } from '@/lib/supabase';
import type {
  Clip,
  ClipWithChannel,
  CreateClipInput,
  ServiceResult,
  ServiceListResult,
} from '@/types/database';

const CLIP_WITH_CHANNEL_QUERY = `
  *,
  channel:channels!channel_id(id, name, slug, thumbnail_url)
`;

export async function getClipById(id: string): Promise<ServiceResult<ClipWithChannel>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('clips')
    .select(CLIP_WITH_CHANNEL_QUERY)
    .eq('id', id)
    .eq('is_published', true)
    .single();
  return { data: data as ClipWithChannel ?? null, error: error?.message ?? null };
}

export async function getClipsByChannel(
  channelId: string,
  limit = 20
): Promise<ServiceListResult<Clip>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('clips')
    .select('*')
    .eq('channel_id', channelId)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(limit);
  return { data: data ?? [], error: error?.message ?? null };
}

export async function getClipsByCreator(
  creatorId: string,
  limit = 50
): Promise<ServiceListResult<Clip>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('clips')
    .select('*')
    .eq('creator_id', creatorId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data: data ?? [], error: error?.message ?? null };
}

export async function getTrendingClips(limit = 20): Promise<ServiceListResult<ClipWithChannel>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('clips')
    .select(CLIP_WITH_CHANNEL_QUERY)
    .eq('is_published', true)
    .order('view_count', { ascending: false })
    .limit(limit);
  return { data: (data as ClipWithChannel[]) ?? [], error: error?.message ?? null };
}

export async function createClip(
  input: CreateClipInput
): Promise<ServiceResult<Clip>> {
  const supabase = await createServerSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { data: null, error: authError?.message ?? 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('clips')
    .insert({
      ...input,
      creator_id: user.id,
      tags: input.tags ?? [],
      duration_seconds: input.duration_seconds ?? 0,
    })
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function updateClip(
  id: string,
  input: Partial<Pick<Clip, 'title' | 'description' | 'thumbnail_url' | 'tags' | 'duration_seconds'>>
): Promise<ServiceResult<Clip>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('clips')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function publishClip(id: string): Promise<ServiceResult<Clip>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('clips')
    .update({ is_published: true, published_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function deleteClip(id: string): Promise<ServiceResult<null>> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('clips').delete().eq('id', id);
  return { data: null, error: error?.message ?? null };
}

export async function incrementClipView(id: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await supabase.rpc('increment_clip_view', { clip_id: id });
}
