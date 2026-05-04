-- StreamForge Initial Schema
-- Run this in your Supabase SQL editor or via supabase db push

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ─── PROFILES ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id                 UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username           TEXT UNIQUE NOT NULL,
  display_name       TEXT NOT NULL,
  avatar_url         TEXT,
  bio                TEXT,
  role               TEXT NOT NULL DEFAULT 'viewer'
                       CHECK (role IN ('viewer', 'creator', 'admin')),
  is_verified        BOOLEAN NOT NULL DEFAULT FALSE,
  stripe_customer_id TEXT UNIQUE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── NETWORKS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS networks (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id            UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  slug                TEXT UNIQUE NOT NULL,
  name                TEXT NOT NULL,
  description         TEXT,
  logo_url            TEXT,
  banner_url          TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  stripe_product_id   TEXT,
  monthly_price_cents INTEGER,
  channel_count       INTEGER NOT NULL DEFAULT 0,
  subscriber_count    INTEGER NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CHANNELS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS channels (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id            UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  network_id          UUID REFERENCES networks(id) ON DELETE SET NULL,
  slug                TEXT UNIQUE NOT NULL,
  name                TEXT NOT NULL,
  description         TEXT,
  tagline             TEXT,
  thumbnail_url       TEXT,
  banner_url          TEXT,
  trailer_url         TEXT,
  category            TEXT NOT NULL DEFAULT 'other',
  tags                TEXT[] NOT NULL DEFAULT '{}',
  is_live             BOOLEAN NOT NULL DEFAULT FALSE,
  live_viewer_count   INTEGER NOT NULL DEFAULT 0,
  subscriber_count    INTEGER NOT NULL DEFAULT 0,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  stripe_product_id   TEXT,
  monthly_price_cents INTEGER,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CHANNEL_NETWORK (junction) ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS channel_network (
  channel_id UUID NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  network_id UUID NOT NULL REFERENCES networks(id) ON DELETE CASCADE,
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (channel_id, network_id)
);

-- ─── CLIPS ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clips (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  channel_id       UUID NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  creator_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title            TEXT NOT NULL,
  description      TEXT,
  thumbnail_url    TEXT,
  video_url        TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  view_count       INTEGER NOT NULL DEFAULT 0,
  like_count       INTEGER NOT NULL DEFAULT 0,
  tags             TEXT[] NOT NULL DEFAULT '{}',
  is_published     BOOLEAN NOT NULL DEFAULT FALSE,
  published_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── WATCH PARTIES ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS watch_parties (
  id                        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_id                   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  channel_id                UUID REFERENCES channels(id) ON DELETE SET NULL,
  title                     TEXT NOT NULL,
  description               TEXT,
  content_url               TEXT NOT NULL,
  content_title             TEXT NOT NULL,
  thumbnail_url             TEXT,
  status                    TEXT NOT NULL DEFAULT 'scheduled'
                              CHECK (status IN ('scheduled', 'live', 'ended')),
  max_participants          INTEGER,
  current_participant_count INTEGER NOT NULL DEFAULT 0,
  is_public                 BOOLEAN NOT NULL DEFAULT TRUE,
  invite_code               TEXT UNIQUE NOT NULL,
  scheduled_at              TIMESTAMPTZ,
  started_at                TIMESTAMPTZ,
  ended_at                  TIMESTAMPTZ,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── WATCH PARTY MEMBERS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS watch_party_members (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  party_id   UUID NOT NULL REFERENCES watch_parties(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role       TEXT NOT NULL DEFAULT 'viewer'
               CHECK (role IN ('host', 'co-host', 'viewer')),
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  left_at    TIMESTAMPTZ,
  is_present BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (party_id, user_id)
);

-- ─── VIP EVENTS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vip_events (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_id          UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  channel_id          UUID REFERENCES channels(id) ON DELETE SET NULL,
  title               TEXT NOT NULL,
  description         TEXT,
  event_type          TEXT NOT NULL DEFAULT 'qa'
                        CHECK (event_type IN ('qa', 'screening', 'meetup', 'premiere', 'workshop')),
  thumbnail_url       TEXT,
  banner_url          TEXT,
  ticket_price_cents  INTEGER NOT NULL DEFAULT 0,
  max_tickets         INTEGER,
  tickets_sold        INTEGER NOT NULL DEFAULT 0,
  status              TEXT NOT NULL DEFAULT 'draft'
                        CHECK (status IN ('draft', 'published', 'live', 'ended', 'cancelled')),
  scheduled_at        TIMESTAMPTZ NOT NULL,
  duration_minutes    INTEGER NOT NULL DEFAULT 60,
  stripe_price_id     TEXT,
  meeting_url         TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── VIP TICKETS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vip_tickets (
  id                       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id                 UUID NOT NULL REFERENCES vip_events(id) ON DELETE CASCADE,
  user_id                  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_payment_intent_id TEXT NOT NULL,
  stripe_charge_id         TEXT,
  amount_paid_cents        INTEGER NOT NULL,
  platform_fee_cents       INTEGER NOT NULL DEFAULT 500,
  status                   TEXT NOT NULL DEFAULT 'pending'
                             CHECK (status IN ('pending', 'confirmed', 'refunded', 'cancelled')),
  ticket_code              TEXT UNIQUE NOT NULL,
  purchased_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, user_id)
);

-- ─── PORTALS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS portals (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type       TEXT NOT NULL
               CHECK (type IN ('streaming', 'network', 'channel', 'community')),
  label      TEXT NOT NULL,
  icon_url   TEXT,
  color      TEXT NOT NULL DEFAULT '#7B4DFF',
  target_id  UUID,
  target_url TEXT,
  position   INTEGER NOT NULL DEFAULT 0,
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── SUBSCRIPTIONS ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_type            TEXT NOT NULL
                           CHECK (target_type IN ('channel', 'network')),
  target_id              UUID NOT NULL,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id        TEXT,
  status                 TEXT NOT NULL DEFAULT 'free'
                           CHECK (status IN ('active', 'cancelled', 'past_due', 'trialing', 'free')),
  current_period_start   TIMESTAMPTZ,
  current_period_end     TIMESTAMPTZ,
  cancelled_at           TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, target_type, target_id)
);

-- ─── AUDIT LOGS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action        TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id   UUID,
  metadata      JSONB NOT NULL DEFAULT '{}',
  ip_address    INET,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── INDEXES ────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_channels_slug       ON channels(slug);
CREATE INDEX IF NOT EXISTS idx_channels_owner      ON channels(owner_id);
CREATE INDEX IF NOT EXISTS idx_channels_network    ON channels(network_id);
CREATE INDEX IF NOT EXISTS idx_channels_live       ON channels(is_live) WHERE is_live = TRUE;
CREATE INDEX IF NOT EXISTS idx_channels_category   ON channels(category);
CREATE INDEX IF NOT EXISTS idx_networks_slug       ON networks(slug);
CREATE INDEX IF NOT EXISTS idx_networks_owner      ON networks(owner_id);
CREATE INDEX IF NOT EXISTS idx_clips_channel       ON clips(channel_id);
CREATE INDEX IF NOT EXISTS idx_clips_published     ON clips(is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_watch_parties_status ON watch_parties(status);
CREATE INDEX IF NOT EXISTS idx_watch_parties_host  ON watch_parties(host_id);
CREATE INDEX IF NOT EXISTS idx_watch_parties_code  ON watch_parties(invite_code);
CREATE INDEX IF NOT EXISTS idx_vip_events_creator  ON vip_events(creator_id);
CREATE INDEX IF NOT EXISTS idx_vip_events_status   ON vip_events(status, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_portals_user        ON portals(user_id, position);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user  ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user     ON audit_logs(user_id, created_at DESC);

-- Full-text search on channels
CREATE INDEX IF NOT EXISTS idx_channels_fts ON channels
  USING gin(to_tsvector('english',
    name || ' ' || COALESCE(description, '') || ' ' || COALESCE(tagline, '')
  ));

-- ─── TRIGGERS ───────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER trg_channels_updated_at
  BEFORE UPDATE ON channels FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER trg_networks_updated_at
  BEFORE UPDATE ON networks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER trg_clips_updated_at
  BEFORE UPDATE ON clips FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER trg_vip_events_updated_at
  BEFORE UPDATE ON vip_events FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE OR REPLACE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
BEGIN
  base_username := COALESCE(
    NEW.raw_user_meta_data->>'username',
    split_part(NEW.email, '@', 1)
  );
  -- Append short UUID suffix to guarantee uniqueness
  final_username := base_username || '_' || substr(replace(NEW.id::text, '-', ''), 1, 6);

  INSERT INTO profiles (id, username, display_name, avatar_url)
  VALUES (
    NEW.id,
    final_username,
    COALESCE(
      NEW.raw_user_meta_data->>'display_name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── ROW LEVEL SECURITY ─────────────────────────────────────────────────────
ALTER TABLE profiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE channels            ENABLE ROW LEVEL SECURITY;
ALTER TABLE networks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_network     ENABLE ROW LEVEL SECURITY;
ALTER TABLE clips               ENABLE ROW LEVEL SECURITY;
ALTER TABLE watch_parties       ENABLE ROW LEVEL SECURITY;
ALTER TABLE watch_party_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE vip_events          ENABLE ROW LEVEL SECURITY;
ALTER TABLE vip_tickets         ENABLE ROW LEVEL SECURITY;
ALTER TABLE portals             ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs          ENABLE ROW LEVEL SECURITY;

-- Profiles: anyone can read, only self can update
CREATE POLICY "profiles_public_read"
  ON profiles FOR SELECT USING (TRUE);
CREATE POLICY "profiles_self_insert"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_self_update"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Channels: public read active, owner full control
CREATE POLICY "channels_public_read"
  ON channels FOR SELECT USING (is_active = TRUE);
CREATE POLICY "channels_owner_insert"
  ON channels FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "channels_owner_update"
  ON channels FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "channels_owner_delete"
  ON channels FOR DELETE USING (auth.uid() = owner_id);

-- Networks: public read active, owner full control
CREATE POLICY "networks_public_read"
  ON networks FOR SELECT USING (is_active = TRUE);
CREATE POLICY "networks_owner_insert"
  ON networks FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "networks_owner_update"
  ON networks FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "networks_owner_delete"
  ON networks FOR DELETE USING (auth.uid() = owner_id);

-- Channel-network junction: public read, channel owner manages
CREATE POLICY "channel_network_public_read"
  ON channel_network FOR SELECT USING (TRUE);
CREATE POLICY "channel_network_owner_write"
  ON channel_network FOR ALL
  USING (EXISTS (
    SELECT 1 FROM channels c WHERE c.id = channel_id AND c.owner_id = auth.uid()
  ));

-- Clips: public read published, creator full control
CREATE POLICY "clips_public_read"
  ON clips FOR SELECT USING (is_published = TRUE);
CREATE POLICY "clips_creator_insert"
  ON clips FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "clips_creator_update"
  ON clips FOR UPDATE USING (auth.uid() = creator_id);
CREATE POLICY "clips_creator_delete"
  ON clips FOR DELETE USING (auth.uid() = creator_id);

-- Watch parties: public read public parties, host full control
CREATE POLICY "parties_public_read"
  ON watch_parties FOR SELECT USING (is_public = TRUE);
CREATE POLICY "parties_host_insert"
  ON watch_parties FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "parties_host_update"
  ON watch_parties FOR UPDATE USING (auth.uid() = host_id);
CREATE POLICY "parties_host_delete"
  ON watch_parties FOR DELETE USING (auth.uid() = host_id);

-- Watch party members: members read their own party, self manage
CREATE POLICY "party_members_read"
  ON watch_party_members FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM watch_parties wp
      WHERE wp.id = party_id AND wp.host_id = auth.uid()
    )
  );
CREATE POLICY "party_members_self_insert"
  ON watch_party_members FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "party_members_self_update"
  ON watch_party_members FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "party_members_self_delete"
  ON watch_party_members FOR DELETE USING (auth.uid() = user_id);

-- VIP events: public read published/live/ended, creator full control
CREATE POLICY "vip_events_public_read"
  ON vip_events FOR SELECT
  USING (status IN ('published', 'live', 'ended'));
CREATE POLICY "vip_events_creator_insert"
  ON vip_events FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "vip_events_creator_update"
  ON vip_events FOR UPDATE USING (auth.uid() = creator_id);
CREATE POLICY "vip_events_creator_delete"
  ON vip_events FOR DELETE USING (auth.uid() = creator_id);

-- VIP tickets: self only
CREATE POLICY "vip_tickets_self_read"
  ON vip_tickets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "vip_tickets_self_insert"
  ON vip_tickets FOR INSERT WITH CHECK (auth.uid() = user_id);
-- Portals: self only
CREATE POLICY "portals_self"
  ON portals FOR ALL USING (auth.uid() = user_id);

-- Subscriptions: self only
CREATE POLICY "subscriptions_self"
  ON subscriptions FOR ALL USING (auth.uid() = user_id);

-- Audit logs: admin read only (inserts via service role)
CREATE POLICY "audit_logs_admin_read"
  ON audit_logs FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- ─── ADDITIONAL RLS POLICIES (owner/creator read access) ────────────────────

-- Channels: owner can read their own channels (including inactive)
CREATE POLICY "channels_owner_read"
  ON channels FOR SELECT USING (auth.uid() = owner_id);

-- Networks: owner can read their own networks (including inactive)
CREATE POLICY "networks_owner_read"
  ON networks FOR SELECT USING (auth.uid() = owner_id);

-- Clips: creator can read their own clips (including unpublished drafts)
CREATE POLICY "clips_creator_read"
  ON clips FOR SELECT USING (auth.uid() = creator_id);

-- VIP events: creator can read their own events (including drafts/cancelled)
CREATE POLICY "vip_events_creator_read"
  ON vip_events FOR SELECT USING (auth.uid() = creator_id);

-- Watch parties: host can read their own parties (including private)
CREATE POLICY "parties_host_read"
  ON watch_parties FOR SELECT USING (auth.uid() = host_id);

-- ─── REMOVE UNSAFE VIP TICKET UPDATE POLICY ─────────────────────────────────
-- vip_tickets_self_update is intentionally NOT created here.
-- Ticket status transitions are performed exclusively via service role
-- in the Stripe webhook handler (bypasses RLS).

-- ─── ADDITIONAL INDEXES ─────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_clips_creator
  ON clips(creator_id);
CREATE INDEX IF NOT EXISTS idx_vip_tickets_event
  ON vip_tickets(event_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_target
  ON subscriptions(target_type, target_id);

-- ─── INCREMENT CLIP VIEW RPC ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION increment_clip_view(clip_id UUID)
RETURNS VOID AS $$
  UPDATE clips SET view_count = view_count + 1 WHERE id = clip_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- ─── CHANNEL CATEGORY CHECK CONSTRAINT ──────────────────────────────────────
ALTER TABLE channels
  ADD CONSTRAINT chk_channel_category
  CHECK (category IN (
    'film', 'tv', 'anime', 'documentary',
    'gaming', 'sports', 'music', 'comedy',
    'news', 'education', 'lifestyle', 'other'
  ));

-- ─── ATOMIC INCREMENT FUNCTIONS ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION increment_tickets_sold(event_id UUID)
RETURNS VOID AS $$
  UPDATE vip_events SET tickets_sold = tickets_sold + 1 WHERE id = event_id;
$$ LANGUAGE sql SECURITY DEFINER;
