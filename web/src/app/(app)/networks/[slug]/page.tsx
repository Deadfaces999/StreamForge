import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { Badge, Button, GlassPanel, Spinner } from '@/components/ui';
import { ChannelCard } from '@/components/cards';
import { SectionHeader } from '@/components/dashboard';
import { formatCount } from '@/lib/format';
import { getNetworkBySlug, getChannelsByNetworkFull } from '@/lib/services';
import { Users, Tv } from 'lucide-react';

interface NetworkPageProps {
  params: Promise<{ slug: string }>;
}

async function NetworkContent({ slug }: { slug: string }) {
  const networkResult = await getNetworkBySlug(slug);
  if (!networkResult.data) notFound();
  const network = networkResult.data;

  const channelsResult = await getChannelsByNetworkFull(network.id);
  const channels = channelsResult.data;

  return (
    <div className="space-y-8">
      {/* Network Banner */}
      <div className="relative w-full rounded-2xl overflow-hidden" style={{ minHeight: 240 }}>
        {network.banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={network.banner_url}
            alt={`${network.name} banner`}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, #7B4DFF30 0%, #00D4FF10 100%)',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/60 to-transparent" />

        <div
          className="relative z-10 flex flex-col justify-end h-full p-6 lg:p-8"
          style={{ minHeight: 240 }}
        >
          <div className="flex items-end gap-4">
            {network.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={network.logo_url}
                alt={network.name}
                className="h-16 w-16 rounded-xl object-cover border-2 border-white/20"
              />
            ) : (
              <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-electric-purple to-neon-blue flex items-center justify-center text-2xl font-black text-white border-2 border-white/20">
                {network.name.charAt(0)}
              </div>
            )}
            <div>
              <h1 className="text-3xl lg:text-4xl font-black text-white">
                {network.name}
              </h1>
              <div className="flex items-center gap-4 mt-1 text-sm text-white/50">
                <span className="flex items-center gap-1">
                  <Tv className="h-4 w-4" />
                  {formatCount(network.channel_count)} channels
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {formatCount(network.subscriber_count)} subscribers
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {network.monthly_price_cents ? (
          <Button variant="glow" size="md">
            Subscribe · ${(network.monthly_price_cents / 100).toFixed(0)}/mo
          </Button>
        ) : (
          <Button variant="glow" size="md">
            Follow Network
          </Button>
        )}
        {network.monthly_price_cents && (
          <Badge variant="premium" size="md">
            ${(network.monthly_price_cents / 100).toFixed(0)}/mo
          </Badge>
        )}
      </div>

      {/* Description */}
      {network.description && (
        <GlassPanel className="p-5">
          <p className="text-white/70 text-sm leading-relaxed">{network.description}</p>
        </GlassPanel>
      )}

      {/* Channels */}
      <section aria-label="Network Channels">
        <SectionHeader
          title="Channels"
          subtitle={`${channels.length} channel${channels.length !== 1 ? 's' : ''} in this network`}
        />
        {channels.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {channels.map((channel) => (
              <ChannelCard key={channel.id} channel={channel} size="sm" />
            ))}
          </div>
        ) : (
          <GlassPanel className="p-10 text-center">
            <Tv className="h-10 w-10 text-white/20 mx-auto mb-3" />
            <p className="text-white/50">No channels in this network yet</p>
          </GlassPanel>
        )}
      </section>
    </div>
  );
}

export default async function NetworkPage({ params }: NetworkPageProps) {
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
        <NetworkContent slug={slug} />
      </Suspense>
    </PageTransition>
  );
}
