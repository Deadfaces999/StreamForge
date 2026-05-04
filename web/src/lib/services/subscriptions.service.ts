import { createServerSupabaseClient } from '@/lib/supabase';
import type {
  Subscription,
  SubscriptionTargetType,
  ServiceResult,
  ServiceListResult,
} from '@/types/database';

export async function getUserSubscriptions(userId: string): Promise<ServiceListResult<Subscription>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data: data ?? [], error: error?.message ?? null };
}

export async function getSubscription(
  userId: string,
  targetType: SubscriptionTargetType,
  targetId: string
): Promise<ServiceResult<Subscription>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function isSubscribed(
  userId: string,
  targetType: SubscriptionTargetType,
  targetId: string
): Promise<boolean> {
  const supabase = await createServerSupabaseClient();
  const { count } = await supabase
    .from('subscriptions')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .in('status', ['active', 'trialing', 'free']);
  return (count ?? 0) > 0;
}

export async function createFreeSubscription(
  userId: string,
  targetType: SubscriptionTargetType,
  targetId: string
): Promise<ServiceResult<Subscription>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .upsert(
      {
        user_id: userId,
        target_type: targetType,
        target_id: targetId,
        status: 'free',
      },
      { onConflict: 'user_id,target_type,target_id' }
    )
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}

export async function cancelSubscription(
  userId: string,
  targetType: SubscriptionTargetType,
  targetId: string
): Promise<ServiceResult<Subscription>> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .select()
    .single();
  return { data: data ?? null, error: error?.message ?? null };
}
