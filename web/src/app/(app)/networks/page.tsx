import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { GlassPanel, Badge, Spinner } from '@/components/ui';
import { formatCount } from '@/lib/format';
import { getFeaturedNetworks } from '@/lib/services';
import { Network } from 'lucide-react';
import Link from 'next/link';

async function NetworksContent() {
  const result = await getFeaturedNetworks(20);
  const networks = result.data;

  if (networks.length === 0) {
    return (
      <GlassPanel className="p-12 text-center">
        <Network className="h-12 w-12 text-white/20 mx-auto mb-4" />
        <p className="text-white/60 font-medium">No networks yet</p>
        <p className="text-white/30 text-sm mt-1">
          Be the first to create a creator network
        </p>
      </GlassPanel>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {networks.map((network) => (
        <Link key={network.id} href={`/networks/${network.slug}`}>
          <GlassPanel
            className="p-5 hover:bg-white/10 transition-colors cursor-pointer group"
            strength="medium"
          >
            <div className="flex items-center gap-4 mb-4">
              {network.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={network.logo_url}
                  alt={network.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
              ) : (
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-electric-purple to-neon-blue flex items-center justify-center text-white font-black text-lg">
                  {network.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="font-bold text-white truncate group-hover:text-electric-purple transition-colors">
                  {network.name}
                </h3>
                {network.monthly_price_cents ? (
                  <Badge variant="premium" size="sm">
                    ${(network.monthly_price_cents / 100).toFixed(0)}/mo
                  </Badge>
                ) : (
                  <Badge variant="free" size="sm">
                    Free
                  </Badge>
                )}
              </div>
            </div>
            {network.description && (
              <p className="text-sm text-white/50 line-clamp-2 mb-4">
                {network.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-xs text-white/40">
              <span>{formatCount(network.channel_count)} channels</span>
              <span>{formatCount(network.subscriber_count)} subscribers</span>
            </div>
          </GlassPanel>
        </Link>
      ))}
    </div>
  );
}

export default function NetworksPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Networks</h1>
          <p className="text-white/40 mt-1">Multi-channel creator networks</p>
        </div>
        <Suspense
          fallback={
            <div className="flex justify-center py-20">
              <Spinner size="lg" color="purple" />
            </div>
          }
        >
          <NetworksContent />
        </Suspense>
      </div>
    </PageTransition>
  );
}
