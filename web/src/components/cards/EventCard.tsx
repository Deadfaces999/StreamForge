'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Calendar, Ticket } from 'lucide-react';
import { Avatar, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { fadeIn } from '@/lib/motion-variants';
import { formatDateFull, formatPrice } from '@/lib/format';
import type { VipEventWithCreator } from '@/types/database';

interface EventCardProps {
  event: VipEventWithCreator;
  className?: string;
}

const EVENT_TYPE_LABELS: Record<string, string> = {
  qa: 'Q&A',
  screening: 'Screening',
  meetup: 'Meetup',
  premiere: 'Premiere',
  workshop: 'Workshop',
};

export function EventCard({ event, className }: EventCardProps) {
  const isSoldOut =
    event.max_tickets !== null && event.tickets_sold >= event.max_tickets;

  return (
    <motion.div
      variants={fadeIn}
      className={cn(
        'shrink-0 w-72 rounded-2xl overflow-hidden glass border border-white/10 group',
        className
      )}
      whileHover={{ y: -4, boxShadow: '0 8px 32px rgba(0,212,255,0.15)' }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {/* Banner */}
      <div className="relative h-36 overflow-hidden">
        {event.banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.banner_url}
            alt={event.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              background:
                'linear-gradient(135deg, #FFD70020 0%, #FF3AF220 50%, #7B4DFF20 100%)',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 to-transparent" />

        {/* VIP badge */}
        <div className="absolute top-3 left-3">
          <Badge variant="vip" size="sm">
            {EVENT_TYPE_LABELS[event.event_type] ?? event.event_type}
          </Badge>
        </div>

        {/* Price */}
        <div className="absolute top-3 right-3">
          <span className="px-2 py-1 rounded-lg bg-black/70 backdrop-blur-sm text-xs font-bold text-yellow-400">
            {formatPrice(event.ticket_price_cents)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-white line-clamp-2 leading-snug text-sm">
          {event.title}
        </h3>

        {/* Creator */}
        <div className="flex items-center gap-2">
          <Avatar
            src={event.creator.avatar_url}
            fallback={event.creator.display_name}
            size="xs"
          />
          <span className="text-xs text-white/60">
            {event.creator.display_name}
            {event.creator.is_verified && (
              <span className="ml-1 text-neon-blue">✓</span>
            )}
          </span>
        </div>

        {/* Date */}
        <div className="flex items-center gap-1.5 text-xs text-white/40">
          <Calendar className="h-3 w-3" />
          {formatDateFull(event.scheduled_at)}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <div className="text-xs text-white/40 flex items-center gap-1">
            <Ticket className="h-3 w-3" />
            {event.max_tickets
              ? `${event.max_tickets - event.tickets_sold} left`
              : 'Unlimited'}
          </div>
          {isSoldOut ? (
            <Button variant="ghost" size="xs" disabled>
              Sold Out
            </Button>
          ) : (
            <Link href={`/events/${event.id}`}>
              <Button variant="glow" size="xs">
                Get Tickets
              </Button>
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}
