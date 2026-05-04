// StreamForge Database Types
// These mirror the Supabase schema defined in supabase/migrations/001_initial_schema.sql

// ─── ENUMS ──────────────────────────────────────────────────────────────────

export type UserRole = 'viewer' | 'creator' | 'admin';

export type ChannelCategory =
  | 'film'
  | 'tv'
  | 'anime'
  | 'documentary'
  | 'gaming'
  | 'sports'
  | 'music'
  | 'comedy'
  | 'news'
  | 'education'
  | 'lifestyle'
  | 'other';

export type WatchPartyStatus = 'scheduled' | 'live' | 'ended';

export type WatchPartyMemberRole = 'host' | 'co-host' | 'viewer';

export type VipEventType = 'qa' | 'screening' | 'meetup' | 'premiere' | 'workshop';

export type VipEventStatus = 'draft' | 'published' | 'live' | 'ended' | 'cancelled';

export type VipTicketStatus = 'pending' | 'confirmed' | 'refunded' | 'cancelled';

export type PortalType = 'streaming' | 'network' | 'channel' | 'community';

export type SubscriptionStatus = 'active' | 'cancelled' | 'past_due' | 'trialing' | 'free';

export type SubscriptionTargetType = 'channel' | 'network';

// ─── CORE ENTITIES ──────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  is_verified: boolean;
  stripe_customer_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Channel {
  id: string;
  owner_id: string;
  network_id: string | null;
  slug: string;
  name: string;
  description: string | null;
  tagline: string | null;
  thumbnail_url: string | null;
  banner_url: string | null;
  trailer_url: string | null;
  category: ChannelCategory;
  tags: string[];
  is_live: boolean;
  live_viewer_count: number;
  subscriber_count: number;
  is_active: boolean;
  stripe_product_id: string | null;
  monthly_price_cents: number | null;
  created_at: string;
  updated_at: string;
}

export interface Network {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  banner_url: string | null;
  is_active: boolean;
  stripe_product_id: string | null;
  monthly_price_cents: number | null;
  channel_count: number;
  subscriber_count: number;
  created_at: string;
  updated_at: string;
}

export interface ChannelNetwork {
  channel_id: string;
  network_id: string;
  joined_at: string;
}

export interface Clip {
  id: string;
  channel_id: string;
  creator_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  video_url: string;
  duration_seconds: number;
  view_count: number;
  like_count: number;
  tags: string[];
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WatchParty {
  id: string;
  host_id: string;
  channel_id: string | null;
  title: string;
  description: string | null;
  content_url: string;
  content_title: string;
  thumbnail_url: string | null;
  status: WatchPartyStatus;
  max_participants: number | null;
  current_participant_count: number;
  is_public: boolean;
  invite_code: string;
  scheduled_at: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
}

export interface WatchPartyMember {
  id: string;
  party_id: string;
  user_id: string;
  role: WatchPartyMemberRole;
  joined_at: string;
  left_at: string | null;
  is_present: boolean;
}

export interface VipEvent {
  id: string;
  creator_id: string;
  channel_id: string | null;
  title: string;
  description: string | null;
  event_type: VipEventType;
  thumbnail_url: string | null;
  banner_url: string | null;
  ticket_price_cents: number;
  max_tickets: number | null;
  tickets_sold: number;
  status: VipEventStatus;
  scheduled_at: string;
  duration_minutes: number;
  stripe_price_id: string | null;
  meeting_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface VipTicket {
  id: string;
  event_id: string;
  user_id: string;
  stripe_payment_intent_id: string;
  stripe_charge_id: string | null;
  amount_paid_cents: number;
  platform_fee_cents: number;
  status: VipTicketStatus;
  ticket_code: string;
  purchased_at: string;
}

export interface Portal {
  id: string;
  user_id: string;
  type: PortalType;
  label: string;
  icon_url: string | null;
  color: string | null;
  target_id: string | null;
  target_url: string | null;
  position: number;
  is_active: boolean;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  target_type: SubscriptionTargetType;
  target_id: string;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

// ─── INPUT / MUTATION TYPES ──────────────────────────────────────────────────

export type CreateChannelInput = {
  name: string;
  slug: string;
  description?: string;
  tagline?: string;
  category: ChannelCategory;
  tags?: string[];
  network_id?: string;
  thumbnail_url?: string;
  banner_url?: string;
  monthly_price_cents?: number;
};

export type UpdateChannelInput = Partial<
  Pick<
    Channel,
    | 'name'
    | 'description'
    | 'tagline'
    | 'thumbnail_url'
    | 'banner_url'
    | 'trailer_url'
    | 'category'
    | 'tags'
    | 'is_active'
    | 'monthly_price_cents'
  >
>;

export type CreateNetworkInput = {
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  banner_url?: string;
  monthly_price_cents?: number;
};

export type UpdateNetworkInput = Partial<
  Pick<
    Network,
    | 'name'
    | 'description'
    | 'logo_url'
    | 'banner_url'
    | 'is_active'
    | 'monthly_price_cents'
  >
>;

export type CreateClipInput = {
  channel_id: string;
  title: string;
  video_url: string;
  description?: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  tags?: string[];
};

export type CreateWatchPartyInput = {
  title: string;
  content_url: string;
  content_title: string;
  description?: string;
  thumbnail_url?: string;
  is_public?: boolean;
  max_participants?: number;
  scheduled_at?: string;
  channel_id?: string;
};

export type CreateVipEventInput = {
  title: string;
  event_type: VipEventType;
  ticket_price_cents: number;
  scheduled_at: string;
  duration_minutes: number;
  description?: string;
  thumbnail_url?: string;
  banner_url?: string;
  max_tickets?: number;
  channel_id?: string;
};

export type UpdateProfileInput = {
  username?: string;
  display_name?: string;
  avatar_url?: string;
  bio?: string;
  role?: 'viewer' | 'creator';
};

export type CreatePortalInput = {
  type: PortalType;
  label: string;
  color: string;
  icon_url?: string;
  target_id?: string;
  target_url?: string;
  position?: number;
};

// ─── JOINED / ENRICHED TYPES ─────────────────────────────────────────────────
// Used when queries join related tables

export interface ChannelWithOwner extends Channel {
  owner: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url' | 'is_verified'>;
}

export interface ChannelWithNetwork extends Channel {
  network: Pick<Network, 'id' | 'name' | 'slug' | 'logo_url'> | null;
}

export interface ChannelFull extends Channel {
  owner: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url' | 'is_verified'>;
  network: Pick<Network, 'id' | 'name' | 'slug' | 'logo_url'> | null;
}

export interface ClipWithChannel extends Clip {
  channel: Pick<Channel, 'id' | 'name' | 'slug' | 'thumbnail_url'>;
}

export interface WatchPartyWithHost extends WatchParty {
  host: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url'>;
}

export interface VipEventWithCreator extends VipEvent {
  creator: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url' | 'is_verified'>;
}

// ─── API RESPONSE TYPES ──────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

export interface ServiceListResult<T> {
  data: T[];
  error: string | null;
  count?: number;
}
