import { createServerSupabaseClient } from '@/lib/supabase';
import type {
  Channel,
  ChannelFull,
  CreateChannelInput,
  UpdateChannelInput,
  ServiceResult,
  ServiceListResult,
} from '@/types/database';

const CHANNEL_WITH_OWNER_QUERY = `
  *,
  owner:profiles!owner_id(id, username, display_name, avatar_url, is_verified),
  network:networks!network_id(id, name, slug, logo_url)
`;

export async function getChannelBySlug(slug: string): Promise<ServiceResult<ChannelFull>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select(CHANNEL_WITH_OWNER_QUERY)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();
  return { data: data as ChannelFull ?? null, error: error?.message ?? null };
}

export async function getFeaturedChannels(limit = 12): Promise<ServiceListResult<ChannelFull>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select(CHANNEL_WITH_OWNER_QUERY)
    .eq('is_active', true)
    .order('subscriber_count', { ascending: false })
    .limit(limit);
  return { data: (data as ChannelFull[]) ?? [], error: error?.message ?? null };
}

export async function getLiveChannels(limit = 20): Promise<ServiceListResult<ChannelFull>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select(CHANNEL_WITH_OWNER_QUERY)
    .eq('is_active', true)
    .eq('is_live', true)
    .order('live_viewer_count', { ascending: false })
    .limit(limit);
  return { data: (data as ChannelFull[]) ?? [], error: error?.message ?? null };
}

export async function getChannelsByCategory(
  category: string,
  limit = 20
): Promise<ServiceListResult<ChannelFull>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select(CHANNEL_WITH_OWNER_QUERY)
    .eq('is_active', true)
    .eq('category', category)
    .order('subscriber_count', { ascending: false })
    .limit(limit);
  return { data: (data as ChannelFull[]) ?? [], error: error?.message ?? null };
}

export async function getChannelsByNetwork(networkId: string): Promise<ServiceListResult<Channel>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select('*')
    .eq('network_id', networkId)
    .eq('is_active', true)
    .order('subscriber_count', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

export async function getChannelsByOwner(ownerId: string): Promise<ServiceListResult<Channel>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

export async function searchChannels(
  query: string,
  limit = 20
): Promise<ServiceListResult<ChannelFull>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select(CHANNEL_WITH_OWNER_QUERY)
    .eq('is_active', true)
    .textSearch('name', query, { type: 'websearch' })
    .limit(limit);
  return { data: (data as ChannelFull[]) ?? [], error: error?.message ?? null };
}

export async function createChannel(
  ownerId: string,
  input: CreateChannelInput
): Promise<ServiceResult<Channel>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .insert({ ...input, owner_id: ownerId, tags: input.tags ?? [] })
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function updateChannel(
  id: string,
  input: UpdateChannelInput
): Promise<ServiceResult<Channel>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function getChannelById(id: string): Promise<ServiceResult<ChannelFull>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select(CHANNEL_WITH_OWNER_QUERY)
    .eq('id', id)
    .single();
  return { data: data as ChannelFull ?? null, error: error?.message ?? null };
}

export async function deleteChannel(id: string): Promise<ServiceResult<null>> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from('channels').delete().eq('id', id);
  return { data: null, error: error?.message ?? null };
}
