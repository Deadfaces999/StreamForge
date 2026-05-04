import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { SectionHeader } from '@/components/dashboard';
import { ChannelCard } from '@/components/cards';
import { Spinner } from '@/components/ui';
import { getFeaturedChannels, getLiveChannels } from '@/lib/services';

async function ChannelsContent() {
  const [featuredResult, liveResult] = await Promise.all([
    getFeaturedChannels(20),
    getLiveChannels(10),
  ]);

  const featured = featuredResult.data;
  const live = liveResult.data;

  return (
    <div className="space-y-10">
      {live.length > 0 && (
        <section>
          <SectionHeader title="Live Now" subtitle={`${live.length} channels streaming`} />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {live.map((channel) => (
              <ChannelCard key={channel.id} channel={channel} size="sm" />
            ))}
          </div>
        </section>
      )}

      <section>
        <SectionHeader
          title="Featured Channels"
          subtitle={`${featured.length} channel${featured.length !== 1 ? 's' : ''}`}
        />
        {featured.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {featured.map((channel) => (
              <ChannelCard key={channel.id} channel={channel} size="sm" showNetwork />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">📺</p>
            <p className="text-white/60">No channels yet — be the first creator!</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default function ChannelsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Channels</h1>
          <p className="text-white/40 mt-1">Browse all creator channels</p>
        </div>
        <Suspense
          fallback={
            <div className="flex justify-center py-20">
              <Spinner size="lg" color="purple" />
            </div>
          }
        >
          <ChannelsContent />
        </Suspense>
      </div>
    </PageTransition>
  );
}
