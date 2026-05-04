import { createServerSupabaseClient } from '@/lib/supabase';
import type {
  VipEvent,
  VipEventWithCreator,
  VipTicket,
  CreateVipEventInput,
  ServiceResult,
  ServiceListResult,
} from '@/types/database';

const EVENT_WITH_CREATOR_QUERY = `
  *,
  creator:profiles!creator_id(id, username, display_name, avatar_url, is_verified)
`;

export async function getVipEventById(id: string): Promise<ServiceResult<VipEventWithCreator>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('vip_events')
    .select(EVENT_WITH_CREATOR_QUERY)
    .eq('id', id)
    .single();
  return { data: data as VipEventWithCreator ?? null, error: error?.message ?? null };
}

export async function getUpcomingVipEvents(limit = 12): Promise<ServiceListResult<VipEventWithCreator>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('vip_events')
    .select(EVENT_WITH_CREATOR_QUERY)
    .in('status', ['published', 'live'])
    .gte('scheduled_at', new Date().toISOString())
    .order('scheduled_at', { ascending: true })
    .limit(limit);
  return { data: (data as VipEventWithCreator[]) ?? [], error: error?.message ?? null };
}

export async function getVipEventsByCreator(
  creatorId: string
): Promise<ServiceListResult<VipEvent>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('vip_events')
    .select('*')
    .eq('creator_id', creatorId)
    .order('scheduled_at', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

export async function createVipEvent(
  creatorId: string,
  input: CreateVipEventInput
): Promise<ServiceResult<VipEvent>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('vip_events')
    .insert({ ...input, creator_id: creatorId })
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function getUserTicketForEvent(
  userId: string,
  eventId: string
): Promise<ServiceResult<VipTicket>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('vip_tickets')
    .select('*')
    .eq('user_id', userId)
    .eq('event_id', eventId)
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function updateVipEvent(
  id: string,
  input: Partial<Pick<VipEvent, 'title' | 'description' | 'status' | 'ticket_price_cents' | 'max_tickets' | 'scheduled_at' | 'duration_minutes' | 'meeting_url'>>
): Promise<ServiceResult<VipEvent>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('vip_events')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function getUserTickets(userId: string): Promise<ServiceListResult<VipTicket>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('vip_tickets')
    .select('*')
    .eq('user_id', userId)
    .order('purchased_at', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}
