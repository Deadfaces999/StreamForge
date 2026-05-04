import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { EventCard } from '@/components/cards';
import { GlassPanel, Spinner } from '@/components/ui';
import { getUpcomingVipEvents } from '@/lib/services';
import { Ticket } from 'lucide-react';

async function EventsContent() {
  const result = await getUpcomingVipEvents(24);
  const events = result.data;

  if (events.length === 0) {
    return (
      <GlassPanel className="p-16 text-center">
        <Ticket className="h-16 w-16 text-white/20 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">No upcoming events</h2>
        <p className="text-white/40 max-w-sm mx-auto">
          VIP events from creators will appear here. Check back soon!
        </p>
      </GlassPanel>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

export default function EventsPage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">VIP Events</h1>
          <p className="text-white/40 mt-1">Exclusive creator experiences</p>
        </div>
        <Suspense
          fallback={
            <div className="flex justify-center py-20">
              <Spinner size="lg" color="purple" />
            </div>
          }
        >
          <EventsContent />
        </Suspense>
      </div>
    </PageTransition>
  );
}
