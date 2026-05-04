import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { Badge, Avatar, GlassPanel, Spinner } from '@/components/ui';
import { TicketPurchaseCard, EventCountdown } from '@/components/events';
import { getVipEventById, getUserTicketForEvent } from '@/lib/services';
import { getUser } from '@/lib/auth/helpers';
import { formatDateFull } from '@/lib/format';
import { Calendar, Clock, Users, CheckCircle } from 'lucide-react';

interface EventPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ticket?: string }>;
}

const EVENT_TYPE_LABELS: Record<string, string> = {
  qa: 'Q&A Session',
  screening: 'Screening',
  meetup: 'Meetup',
  premiere: 'Premiere',
  workshop: 'Workshop',
};

async function EventContent({ id, ticketSuccess }: { id: string; ticketSuccess: boolean }) {
  const [eventResult, user] = await Promise.all([
    getVipEventById(id),
    getUser(),
  ]);

  if (!eventResult.data) notFound();
  const event = eventResult.data;

  // Check if user already has a ticket
  let existingTicket = null;
  if (user) {
    const ticketResult = await getUserTicketForEvent(user.id, id);
    existingTicket = ticketResult.data;
  }

  const isUpcoming = new Date(event.scheduled_at) > new Date();

  return (
    <div className="space-y-8">
      {/* Success banner */}
      {ticketSuccess && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-green-500/10 border border-green-500/30">
          <CheckCircle className="h-5 w-5 text-green-400 shrink-0" />
          <div>
            <p className="font-semibold text-green-400">Ticket purchased successfully!</p>
            <p className="text-sm text-white/50">Your ticket details are below. Check your email for confirmation.</p>
          </div>
        </div>
      )}

      {/* Banner */}
      <div className="relative w-full rounded-2xl overflow-hidden" style={{ minHeight: 300 }}>
        {event.banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.banner_url}
            alt={event.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, #FFD70020 0%, #FF3AF220 40%, #7B4DFF20 100%)',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/60 to-transparent" />

        <div className="relative z-10 flex flex-col justify-end h-full p-6 lg:p-10" style={{ minHeight: 300 }}>
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <Badge variant="vip" size="md">
                {EVENT_TYPE_LABELS[event.event_type] ?? event.event_type}
              </Badge>
              {event.status === 'live' && (
                <Badge variant="live" size="md" pulse>Live Now</Badge>
              )}
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-white leading-tight">
              {event.title}
            </h1>
            {isUpcoming && (
              <EventCountdown scheduledAt={event.scheduled_at} />
            )}
          </div>
        </div>
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: event details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Creator */}
          <div className="flex items-center gap-4">
            <Avatar
              src={event.creator.avatar_url}
              fallback={event.creator.display_name}
              size="lg"
              ring="pink"
            />
            <div>
              <p className="font-bold text-white text-lg">{event.creator.display_name}</p>
              <p className="text-white/50 text-sm">@{event.creator.username}</p>
            </div>
          </div>

          {/* Event meta */}
          <GlassPanel className="p-5 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-electric-purple shrink-0" />
              <span className="text-white/70">{formatDateFull(event.scheduled_at)}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 text-neon-blue shrink-0" />
              <span className="text-white/70">{event.duration_minutes} minutes</span>
            </div>
            {event.max_tickets && (
              <div className="flex items-center gap-3 text-sm">
                <Users className="h-4 w-4 text-plasma-pink shrink-0" />
                <span className="text-white/70">
                  {event.max_tickets - event.tickets_sold} of {event.max_tickets} tickets remaining
                </span>
              </div>
            )}
          </GlassPanel>

          {/* Description */}
          {event.description && (
            <GlassPanel className="p-5">
              <h2 className="font-semibold text-white mb-3">About This Event</h2>
              <p className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap">
                {event.description}
              </p>
            </GlassPanel>
          )}
        </div>

        {/* Right: ticket purchase */}
        <div className="lg:col-span-1">
          <TicketPurchaseCard event={event} existingTicket={existingTicket} />
        </div>
      </div>
    </div>
  );
}

export default async function EventPage({ params, searchParams }: EventPageProps) {
  const [{ id }, { ticket }] = await Promise.all([params, searchParams]);
  return (
    <PageTransition>
      <Suspense
        fallback={
          <div className="flex justify-center py-20">
            <Spinner size="lg" color="purple" />
          </div>
        }
      >
        <EventContent id={id} ticketSuccess={ticket === 'success'} />
      </Suspense>
    </PageTransition>
  );
}
