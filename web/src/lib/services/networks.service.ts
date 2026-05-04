import { createServerSupabaseClient } from '@/lib/supabase';
import type {
  Network,
  ChannelFull,
  CreateNetworkInput,
  UpdateNetworkInput,
  ServiceResult,
  ServiceListResult,
} from '@/types/database';

export async function getNetworkBySlug(slug: string): Promise<ServiceResult<Network>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('networks')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function getFeaturedNetworks(limit = 8): Promise<ServiceListResult<Network>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('networks')
    .select('*')
    .eq('is_active', true)
    .order('subscriber_count', { ascending: false })
    .limit(limit);
  return { data: data ?? [], error: error?.message ?? null };
}

export async function getNetworksByOwner(ownerId: string): Promise<ServiceListResult<Network>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('networks')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

export async function createNetwork(
  ownerId: string,
  input: CreateNetworkInput
): Promise<ServiceResult<Network>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('networks')
    .insert({ ...input, owner_id: ownerId })
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function updateNetwork(
  id: string,
  input: UpdateNetworkInput
): Promise<ServiceResult<Network>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('networks')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function getNetworkById(id: string): Promise<ServiceResult<Network>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('networks')
    .select('*')
    .eq('id', id)
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

const CHANNEL_WITH_OWNER_QUERY = `
  *,
  owner:profiles!owner_id(id, username, display_name, avatar_url, is_verified),
  network:networks!network_id(id, name, slug, logo_url)
`;

/**
 * Returns all active channels for a network with full owner and network join data.
 */
export async function getChannelsByNetworkFull(networkId: string): Promise<ServiceListResult<ChannelFull>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('channels')
    .select(CHANNEL_WITH_OWNER_QUERY)
    .eq('network_id', networkId)
    .eq('is_active', true)
    .order('subscriber_count', { ascending: false });
  return { data: (data as ChannelFull[]) ?? [], error: error?.message ?? null };
}
