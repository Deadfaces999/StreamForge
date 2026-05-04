import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { WatchPartyCard } from '@/components/cards';
import { SectionHeader } from '@/components/dashboard';
import { GlassPanel, Button, Spinner } from '@/components/ui';
import { getLiveWatchParties } from '@/lib/services';
import { PartyPopper, Plus } from 'lucide-react';
import Link from 'next/link';

async function WatchPartiesContent() {
  const result = await getLiveWatchParties(20);
  const parties = result.data;

  return (
    <div className="space-y-8">
      {parties.length > 0 ? (
        <section aria-label="Live Watch Parties">
          <SectionHeader
            title="Live Now"
            subtitle={`${parties.length} active watch ${parties.length === 1 ? 'party' : 'parties'}`}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {parties.map((party) => (
              <WatchPartyCard key={party.id} party={party} />
            ))}
          </div>
        </section>
      ) : (
        <GlassPanel className="p-16 text-center">
          <PartyPopper className="h-16 w-16 text-white/20 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">No live parties right now</h2>
          <p className="text-white/40 mb-6 max-w-sm mx-auto">
            Start a watch party and invite friends to watch together!
          </p>
          <Link href="/watch-parties/new">
            <Button variant="glow" size="lg" leftIcon={<Plus className="h-4 w-4" />}>
              Start a Watch Party
            </Button>
          </Link>
        </GlassPanel>
      )}
    </div>
  );
}

export default function WatchPartiesPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Watch Parties</h1>
            <p className="text-white/40 mt-1">Watch together, in sync</p>
          </div>
          <Link href="/watch-parties/new">
            <Button variant="glow" size="md" leftIcon={<Plus className="h-4 w-4" />}>
              Start Party
            </Button>
          </Link>
        </div>
        <Suspense
          fallback={
            <div className="flex justify-center py-20">
              <Spinner size="lg" color="purple" />
            </div>
          }
        >
          <WatchPartiesContent />
        </Suspense>
      </div>
    </PageTransition>
  );
}
