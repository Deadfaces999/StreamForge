import { requireCreator } from '@/lib/auth/helpers';
import { PageTransition } from '@/components/shell/PageTransition';
import { CreatorNav, AnalyticsCard } from '@/components/creator';
import { GlassPanel, Button, Badge } from '@/components/ui';
import { getChannelsByOwner, getClipsByCreator, getVipEventsByCreator } from '@/lib/services';
import { Tv, Film, Ticket, Users, Plus, ArrowRight } from 'lucide-react';
import { formatCount } from '@/lib/format';
import Link from 'next/link';

export default async function CreatorDashboardPage() {
  const profile = await requireCreator();

  const [channelsResult, clipsResult, eventsResult] = await Promise.all([
    getChannelsByOwner(profile.id),
    getClipsByCreator(profile.id, 100),
    getVipEventsByCreator(profile.id),
  ]);

  const channels = channelsResult.data;
  const clips = clipsResult.data;
  const events = eventsResult.data;

  const totalSubscribers = channels.reduce((sum, ch) => sum + ch.subscriber_count, 0);
  const totalViews = clips.reduce((sum, cl) => sum + cl.view_count, 0);
  const publishedClips = clips.filter((c) => c.is_published).length;
  const upcomingEvents = events.filter(
    (e) => e.status === 'published' || e.status === 'draft'
  ).length;

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Creator Studio</h1>
            <p className="text-white/40 mt-1">Welcome back, {profile.display_name}</p>
          </div>
          <Link href="/creator/channels/new">
            <Button variant="glow" size="md" leftIcon={<Plus className="h-4 w-4" />}>
              New Channel
            </Button>
          </Link>
        </div>

        <CreatorNav />

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <AnalyticsCard
            title="Total Subscribers"
            value={formatCount(totalSubscribers)}
            icon={<Users className="h-5 w-5" />}
            color="purple"
          />
          <AnalyticsCard
            title="Channels"
            value={channels.length}
            icon={<Tv className="h-5 w-5" />}
            color="blue"
          />
          <AnalyticsCard
            title="Total Views"
            value={formatCount(totalViews)}
            subtitle={`${publishedClips} published clips`}
            icon={<Film className="h-5 w-5" />}
            color="pink"
          />
          <AnalyticsCard
            title="VIP Events"
            value={upcomingEvents}
            subtitle="upcoming"
            icon={<Ticket className="h-5 w-5" />}
            color="teal"
          />
        </div>

        {/* Channels overview */}
        <GlassPanel className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Your Channels</h2>
            <Link
              href="/creator/channels"
              className="flex items-center gap-1 text-sm text-electric-purple hover:text-white transition-colors"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {channels.length === 0 ? (
            <div className="text-center py-8">
              <Tv className="h-10 w-10 text-white/20 mx-auto mb-3" />
              <p className="text-white/50 text-sm">No channels yet</p>
              <Link href="/creator/channels/new">
                <Button
                  variant="glow"
                  size="sm"
                  className="mt-3"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  Create Your First Channel
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {channels.slice(0, 3).map((channel) => (
                <div
                  key={channel.id}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <div className="h-10 w-10 rounded-xl overflow-hidden bg-gradient-to-br from-electric-purple/30 to-neon-blue/30 shrink-0 flex items-center justify-center">
                    {channel.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={channel.thumbnail_url}
                        alt={channel.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white/60 font-bold text-sm">
                        {channel.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">{channel.name}</p>
                    <p className="text-xs text-white/40">
                      {formatCount(channel.subscriber_count)} subscribers
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {channel.is_live && (
                      <Badge variant="live" size="sm" pulse>
                        Live
                      </Badge>
                    )}
                    <Link href={`/creator/channels/${channel.id}`}>
                      <Button variant="ghost" size="xs">
                        Edit
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassPanel>
      </div>
    </PageTransition>
  );
}
