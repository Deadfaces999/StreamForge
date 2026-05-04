import { requireCreator } from '@/lib/auth/helpers';
import { PageTransition } from '@/components/shell/PageTransition';
import { CreatorNav } from '@/components/creator';
import { GlassPanel } from '@/components/ui';
import { TrendingUp } from 'lucide-react';

export default async function CreatorAnalyticsPage() {
  await requireCreator();

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="text-white/40 mt-1">Detailed insights coming soon</p>
        </div>
        <CreatorNav />
        <GlassPanel className="p-16 text-center">
          <TrendingUp className="h-16 w-16 text-white/20 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Analytics Coming Soon</h2>
          <p className="text-white/40 max-w-sm mx-auto">
            Detailed channel analytics, audience insights, and revenue tracking will be available here.
          </p>
        </GlassPanel>
      </div>
    </PageTransition>
  );
}
