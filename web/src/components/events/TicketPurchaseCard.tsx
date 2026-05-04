'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Ticket, Lock, CheckCircle, ExternalLink } from 'lucide-react';
import { Button, GlassPanel, Badge } from '@/components/ui';
import { formatPrice, formatDateFull } from '@/lib/format';
import { useAuthStore } from '@/lib/stores/auth.store';
import { scaleIn } from '@/lib/motion-variants';
import type { VipEventWithCreator, VipTicket } from '@/types/database';

interface TicketPurchaseCardProps {
  event: VipEventWithCreator;
  existingTicket: VipTicket | null;
}

export function TicketPurchaseCard({ event, existingTicket }: TicketPurchaseCardProps) {
  const { isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSoldOut = event.max_tickets !== null && event.tickets_sold >= event.max_tickets;
  const isPast = new Date(event.scheduled_at).getTime() < Date.now() && event.status !== 'live';
  const ticketsLeft = event.max_tickets ? event.max_tickets - event.tickets_sold : null;

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      window.location.href = `/auth/login?next=/events/${event.id}`;
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/stripe/create-vip-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: event.id }),
      });

      const data = await res.json() as { url?: string; error?: string };

      if (!res.ok || !data.url) {
        setError(data.error ?? 'Failed to start checkout');
        return;
      }

      window.location.href = data.url;
    } catch {
      setError('Network error — please try again');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div variants={scaleIn} initial="hidden" animate="visible">
      <GlassPanel strength="strong" className="p-6 space-y-5">
        {/* Price */}
        <div className="text-center">
          <p className="text-4xl font-black text-white">
            {formatPrice(event.ticket_price_cents)}
          </p>
          <p className="text-sm text-white/40 mt-1">per ticket · platform fee included</p>
        </div>

        {/* Event details */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-white/50">Date</span>
            <span className="text-white font-medium">{formatDateFull(event.scheduled_at)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/50">Duration</span>
            <span className="text-white font-medium">{event.duration_minutes} minutes</span>
          </div>
          {ticketsLeft !== null && (
            <div className="flex justify-between">
              <span className="text-white/50">Availability</span>
              <span className={ticketsLeft <= 10 ? 'text-red-400 font-medium' : 'text-white font-medium'}>
                {ticketsLeft} tickets left
              </span>
            </div>
          )}
        </div>

        <div className="h-px bg-white/10" />

        {/* CTA */}
        {existingTicket ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-3 rounded-xl bg-green-500/10 border border-green-500/30">
              <CheckCircle className="h-5 w-5 text-green-400 shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-400">You have a ticket!</p>
                <p className="text-xs text-white/40">Code: {existingTicket.ticket_code}</p>
              </div>
            </div>
            {event.meeting_url && existingTicket.status === 'confirmed' && (
              <Button
                variant="glow-blue"
                size="lg"
                className="w-full"
                rightIcon={<ExternalLink className="h-4 w-4" />}
                onClick={() => window.open(event.meeting_url!, '_blank')}
              >
                Join Event
              </Button>
            )}
          </div>
        ) : isSoldOut ? (
          <Button variant="ghost" size="lg" className="w-full" disabled>
            Sold Out
          </Button>
        ) : isPast ? (
          <Button variant="ghost" size="lg" className="w-full" disabled>
            Event Ended
          </Button>
        ) : (
          <div className="space-y-3">
            <Button
              variant="glow"
              size="lg"
              className="w-full"
              loading={isLoading}
              leftIcon={<Ticket className="h-4 w-4" />}
              onClick={handlePurchase}
            >
              {isAuthenticated ? 'Get Ticket' : 'Sign In to Buy'}
            </Button>
            {error && <p className="text-xs text-red-400 text-center">{error}</p>}
            <div className="flex items-center justify-center gap-1.5 text-xs text-white/30">
              <Lock className="h-3 w-3" />
              Secure checkout via Stripe
            </div>
          </div>
        )}

        {/* Ticket count */}
        {event.tickets_sold > 0 && (
          <p className="text-center text-xs text-white/30">
            {event.tickets_sold} ticket{event.tickets_sold !== 1 ? 's' : ''} sold
          </p>
        )}

        {/* VIP badge */}
        <div className="flex justify-center">
          <Badge variant="vip" size="md">VIP Experience</Badge>
        </div>
      </GlassPanel>
    </motion.div>
  );
}
