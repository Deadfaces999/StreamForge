import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { Badge, Button, Avatar, GlassPanel, Spinner } from '@/components/ui';
import { ClipCard } from '@/components/cards';
import { SectionHeader, LiveIndicator } from '@/components/dashboard';
import { formatCount } from '@/lib/format';
import { getChannelBySlug, getClipsByChannel } from '@/lib/services';
import { Users, Play, Bell } from 'lucide-react';
import Link from 'next/link';
import type { ClipWithChannel } from '@/types/database';

interface ChannelPageProps {
  params: Promise<{ slug: string }>;
}

async function ChannelContent({ slug }: { slug: string }) {
  const channelResult = await getChannelBySlug(slug);
  if (!channelResult.data) notFound();
  const channel = channelResult.data;

  const clipsResult = await getClipsByChannel(channel.id, 12);
  const rawClips = clipsResult.data;

  // Attach channel info to each clip to satisfy ClipWithChannel type
  const clips: ClipWithChannel[] = rawClips.map((clip) => ({
    ...clip,
    channel: {
      id: channel.id,
      name: channel.name,
      slug: channel.slug,
      thumbnail_url: channel.thumbnail_url,
    },
  }));

  return (
    <div className="space-y-8">
      {/* Channel Banner */}
      <div className="relative w-full rounded-2xl overflow-hidden" style={{ minHeight: 280 }}>
        {channel.banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={channel.banner_url}
            alt={`${channel.name} banner`}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, #7B4DFF20 0%, #00D4FF10 50%, #FF3AF220 100%)',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/50 to-transparent" />

        {/* Channel info overlay */}
        <div
          className="relative z-10 flex flex-col justify-end h-full p-6 lg:p-8"
          style={{ minHeight: 280 }}
        >
          <div className="flex items-end gap-4">
            {/* Channel avatar */}
            <div
              className="h-20 w-20 rounded-2xl overflow-hidden border-2 border-white/20 shrink-0"
              style={{ background: 'linear-gradient(135deg, #7B4DFF, #00D4FF)' }}
            >
              {channel.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={channel.thumbnail_url}
                  alt={channel.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl font-black text-white">
                  {channel.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {channel.is_live && (
                  <LiveIndicator viewerCount={channel.live_viewer_count} />
                )}
                <Badge variant="default" size="sm" className="capitalize">
                  {channel.category}
                </Badge>
                {channel.network && (
                  <Link href={`/networks/${channel.network.slug}`}>
                    <Badge variant="premium" size="sm">
                      {channel.network.name}
                    </Badge>
                  </Link>
                )}
              </div>
              <h1 className="text-3xl lg:text-4xl font-black text-white truncate">
                {channel.name}
              </h1>
              {channel.tagline && (
                <p className="text-white/60 mt-1 text-sm">{channel.tagline}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Channel meta + actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar
            src={channel.owner.avatar_url}
            fallback={channel.owner.display_name}
            size="md"
            ring="purple"
          />
          <div>
            <p className="font-semibold text-white">{channel.owner.display_name}</p>
            <p className="text-sm text-white/40">@{channel.owner.username}</p>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-white/50 ml-4">
            <Users className="h-4 w-4" />
            <span>{formatCount(channel.subscriber_count)} subscribers</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {channel.is_live && (
            <Button
              variant="glow-blue"
              size="md"
              leftIcon={<Play className="h-4 w-4" />}
            >
              Watch Live
            </Button>
          )}
          <Button variant="glow" size="md" leftIcon={<Bell className="h-4 w-4" />}>
            Follow
          </Button>
          {channel.monthly_price_cents && (
            <Button variant="glow-pink" size="md">
              Subscribe · ${(channel.monthly_price_cents / 100).toFixed(0)}/mo
            </Button>
          )}
        </div>
      </div>

      {/* Description */}
      {channel.description && (
        <GlassPanel className="p-5">
          <p className="text-white/70 text-sm leading-relaxed">{channel.description}</p>
          {channel.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {channel.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full text-xs bg-white/5 text-white/40 border border-white/10"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </GlassPanel>
      )}

      {/* Clips */}
      {clips.length > 0 ? (
        <section aria-label="Channel Clips">
          <SectionHeader title="Clips" subtitle={`${clips.length} clips`} />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {clips.map((clip) => (
              <ClipCard key={clip.id} clip={clip} size="sm" />
            ))}
          </div>
        </section>
      ) : (
        <GlassPanel className="p-10 text-center">
          <Play className="h-10 w-10 text-white/20 mx-auto mb-3" />
          <p className="text-white/50">No clips yet</p>
        </GlassPanel>
      )}
    </div>
  );
}

export default async function ChannelPage({ params }: ChannelPageProps) {
  const { slug } = await params;
  return (
    <PageTransition>
      <Suspense
        fallback={
          <div className="flex justify-center py-20">
            <Spinner size="lg" color="purple" />
          </div>
        }
      >
        <ChannelContent slug={slug} />
      </Suspense>
    </PageTransition>
  );
}
