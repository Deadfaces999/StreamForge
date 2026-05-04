import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { HeroSection, SectionHeader, HorizontalScroll } from '@/components/dashboard';
import { ChannelCard, ClipCard, WatchPartyCard, EventCard } from '@/components/cards';
import { Spinner } from '@/components/ui';
import {
  getFeaturedChannels,
  getLiveChannels,
  getTrendingClips,
  getLiveWatchParties,
  getUpcomingVipEvents,
} from '@/lib/services';

async function DashboardContent() {
  // Parallel data fetching
  const [featuredResult, liveResult, clipsResult, partiesResult, eventsResult] =
    await Promise.all([
      getFeaturedChannels(8),
      getLiveChannels(10),
      getTrendingClips(10),
      getLiveWatchParties(6),
      getUpcomingVipEvents(6),
    ]);

  const featuredChannels = featuredResult.data;
  const liveChannels = liveResult.data;
  const trendingClips = clipsResult.data;
  const liveParties = partiesResult.data;
  const upcomingEvents = eventsResult.data;

  const heroChannel = liveChannels[0] ?? featuredChannels[0] ?? null;

  return (
    <div className="space-y-10">
      {/* Cinematic Hero */}
      <HeroSection featuredChannel={heroChannel} />

      {/* Live Now */}
      {liveChannels.length > 0 && (
        <section aria-label="Live Now">
          <SectionHeader
            title="Live Now"
            subtitle="Channels streaming right now"
            href="/channels?filter=live"
          />
          <HorizontalScroll>
            {liveChannels.map((channel) => (
              <ChannelCard key={channel.id} channel={channel} size="md" />
            ))}
          </HorizontalScroll>
        </section>
      )}

      {/* Featured Channels */}
      {featuredChannels.length > 0 && (
        <section aria-label="Featured Channels">
          <SectionHeader
            title="Featured Channels"
            subtitle="Top creator channels on StreamForge"
            href="/channels"
          />
          <HorizontalScroll>
            {featuredChannels.map((channel) => (
              <ChannelCard key={channel.id} channel={channel} size="md" showNetwork />
            ))}
          </HorizontalScroll>
        </section>
      )}

      {/* Trending Clips */}
      {trendingClips.length > 0 && (
        <section aria-label="Trending Clips">
          <SectionHeader
            title="Trending Clips"
            subtitle="Most watched clips this week"
            href="/clips"
          />
          <HorizontalScroll>
            {trendingClips.map((clip) => (
              <ClipCard key={clip.id} clip={clip} size="md" />
            ))}
          </HorizontalScroll>
        </section>
      )}

      {/* Live Watch Parties */}
      {liveParties.length > 0 && (
        <section aria-label="Watch Parties">
          <SectionHeader
            title="Watch Parties"
            subtitle="Join a live watch party"
            href="/watch-parties"
          />
          <HorizontalScroll>
            {liveParties.map((party) => (
              <WatchPartyCard key={party.id} party={party} />
            ))}
          </HorizontalScroll>
        </section>
      )}

      {/* VIP Events */}
      {upcomingEvents.length > 0 && (
        <section aria-label="VIP Events">
          <SectionHeader
            title="VIP Events"
            subtitle="Exclusive creator experiences"
            href="/events"
          />
          <HorizontalScroll>
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </HorizontalScroll>
        </section>
      )}

      {/* Empty state — no content yet */}
      {featuredChannels.length === 0 &&
        liveChannels.length === 0 &&
        trendingClips.length === 0 && (
          <div className="text-center py-20 space-y-4">
            <p className="text-6xl">🎬</p>
            <h2 className="text-2xl font-bold text-white">The universe is loading</h2>
            <p className="text-white/40 max-w-md mx-auto">
              StreamForge is just getting started. Be among the first creators to launch a
              channel.
            </p>
          </div>
        )}
    </div>
  );
}

export default function HomePage() {
  return (
    <PageTransition>
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-32">
            <Spinner size="lg" color="purple" />
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </PageTransition>
  );
}
