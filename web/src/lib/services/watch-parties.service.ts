import { createServerSupabaseClient } from '@/lib/supabase';
import type {
  WatchParty,
  WatchPartyMember,
  WatchPartyWithHost,
  CreateWatchPartyInput,
  ServiceResult,
  ServiceListResult,
} from '@/types/database';

const PARTY_WITH_HOST_QUERY = `
  *,
  host:profiles!host_id(id, username, display_name, avatar_url)
`;

function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

export async function getWatchPartyById(id: string): Promise<ServiceResult<WatchPartyWithHost>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('watch_parties')
    .select(PARTY_WITH_HOST_QUERY)
    .eq('id', id)
    .single();
  return { data: data as WatchPartyWithHost ?? null, error: error?.message ?? null };
}

export async function getWatchPartyByCode(code: string): Promise<ServiceResult<WatchPartyWithHost>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('watch_parties')
    .select(PARTY_WITH_HOST_QUERY)
    .eq('invite_code', code)
    .single();
  return { data: data as WatchPartyWithHost ?? null, error: error?.message ?? null };
}

export async function getLiveWatchParties(limit = 12): Promise<ServiceListResult<WatchPartyWithHost>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('watch_parties')
    .select(PARTY_WITH_HOST_QUERY)
    .eq('status', 'live')
    .eq('is_public', true)
    .order('current_participant_count', { ascending: false })
    .limit(limit);
  return { data: (data as WatchPartyWithHost[]) ?? [], error: error?.message ?? null };
}

export async function createWatchParty(
  hostId: string,
  input: CreateWatchPartyInput
): Promise<ServiceResult<WatchParty>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('watch_parties')
    .insert({
      ...input,
      host_id: hostId,
      invite_code: generateInviteCode(),
      is_public: input.is_public ?? true,
    })
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function updateWatchParty(
  id: string,
  input: Partial<Pick<WatchParty, 'title' | 'description' | 'status' | 'started_at' | 'ended_at' | 'max_participants'>>
): Promise<ServiceResult<WatchParty>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('watch_parties')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function joinWatchParty(
  partyId: string,
  userId: string
): Promise<ServiceResult<null>> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('watch_party_members')
    .upsert(
      { party_id: partyId, user_id: userId, role: 'viewer', is_present: true },
      { onConflict: 'party_id,user_id' }
    );
  return { data: null, error: error?.message ?? null };
}

export async function leaveWatchParty(
  partyId: string,
  userId: string
): Promise<ServiceResult<null>> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from('watch_party_members')
    .update({ is_present: false, left_at: new Date().toISOString() })
    .eq('party_id', partyId)
    .eq('user_id', userId);
  return { data: null, error: error?.message ?? null };
}

export async function getWatchPartyMembers(
  partyId: string
): Promise<ServiceListResult<WatchPartyMember>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('watch_party_members')
    .select('*')
    .eq('party_id', partyId)
    .eq('is_present', true)
    .order('joined_at', { ascending: true });
  return { data: data ?? [], error: error?.message ?? null };
}
