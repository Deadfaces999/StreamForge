import { requireCreator } from '@/lib/auth/helpers';
import { PageTransition } from '@/components/shell/PageTransition';
import { CreatorNav } from '@/components/creator';
import { GlassPanel, Button, Badge } from '@/components/ui';
import { getChannelsByOwner } from '@/lib/services';
import { Plus, Tv, Edit, Eye } from 'lucide-react';
import { formatCount } from '@/lib/format';
import Link from 'next/link';

export default async function CreatorChannelsPage() {
  const profile = await requireCreator();
  const result = await getChannelsByOwner(profile.id);
  const channels = result.data;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">My Channels</h1>
            <p className="text-white/40 mt-1">
              {channels.length} channel{channels.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link href="/creator/channels/new">
            <Button variant="glow" size="md" leftIcon={<Plus className="h-4 w-4" />}>
              New Channel
            </Button>
          </Link>
        </div>

        <CreatorNav />

        {channels.length === 0 ? (
          <GlassPanel className="p-16 text-center">
            <Tv className="h-16 w-16 text-white/20 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">No channels yet</h2>
            <p className="text-white/40 mb-6 max-w-sm mx-auto">
              Create your first channel and start building your audience on StreamForge.
            </p>
            <Link href="/creator/channels/new">
              <Button variant="glow" size="lg" leftIcon={<Plus className="h-4 w-4" />}>
                Create Your First Channel
              </Button>
            </Link>
          </GlassPanel>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {channels.map((channel) => (
              <GlassPanel key={channel.id} className="p-5 space-y-4">
                {/* Channel header */}
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl overflow-hidden bg-gradient-to-br from-electric-purple/30 to-neon-blue/30 shrink-0 flex items-center justify-center">
                    {channel.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={channel.thumbnail_url}
                        alt={channel.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white/60 font-bold">
                        {channel.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-white truncate">{channel.name}</h3>
                    <p className="text-xs text-white/40 capitalize">{channel.category}</p>
                  </div>
                  {channel.is_live && (
                    <Badge variant="live" size="sm" pulse>
                      Live
                    </Badge>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="glass rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-white">
                      {formatCount(channel.subscriber_count)}
                    </p>
                    <p className="text-xs text-white/40">Subscribers</p>
                  </div>
                  <div className="glass rounded-xl p-3 text-center">
                    <p className="text-lg font-bold text-white">
                      {channel.is_active ? 'Active' : 'Inactive'}
                    </p>
                    <p className="text-xs text-white/40">Status</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link href={`/channels/${channel.slug}`} className="flex-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                    >
                      View
                    </Button>
                  </Link>
                  <Link href={`/creator/channels/${channel.id}`} className="flex-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      leftIcon={<Edit className="h-3.5 w-3.5" />}
                    >
                      Edit
                    </Button>
                  </Link>
                </div>
              </GlassPanel>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
