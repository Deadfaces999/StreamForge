'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Users, Calendar } from 'lucide-react';
import { Avatar, Badge, Button } from '@/components/ui';
import { LiveIndicator } from '@/components/dashboard/LiveIndicator';
import { cn } from '@/lib/cn';
import { fadeIn } from '@/lib/motion-variants';
import { formatDate } from '@/lib/format';
import type { WatchPartyWithHost } from '@/types/database';

interface WatchPartyCardProps {
  party: WatchPartyWithHost;
  className?: string;
}

export function WatchPartyCard({ party, className }: WatchPartyCardProps) {
  const isLive = party.status === 'live';

  return (
    <motion.div
      variants={fadeIn}
      className={cn(
        'shrink-0 w-72 rounded-2xl overflow-hidden glass border border-white/10 group',
        className
      )}
      whileHover={{ y: -4, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {/* Thumbnail / header */}
      <div className="relative h-36 overflow-hidden">
        {party.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={party.thumbnail_url}
            alt={party.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              background:
                'linear-gradient(135deg, #7B4DFF20 0%, #00D4FF10 50%, #FF3AF220 100%)',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 to-transparent" />

        {/* Status */}
        <div className="absolute top-3 left-3">
          {isLive ? (
            <LiveIndicator viewerCount={party.current_participant_count} size="sm" />
          ) : (
            <Badge variant="default" size="sm">
              Scheduled
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-white line-clamp-2 leading-snug text-sm">
          {party.title}
        </h3>

        <p className="text-xs text-white/50 line-clamp-1">{party.content_title}</p>

        {/* Host */}
        <div className="flex items-center gap-2">
          <Avatar
            src={party.host.avatar_url}
            fallback={party.host.display_name}
            size="xs"
          />
          <span className="text-xs text-white/60">@{party.host.username}</span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-3 text-xs text-white/40">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {party.current_participant_count}
              {party.max_participants !== null && `/${party.max_participants}`}
            </span>
            {party.scheduled_at && !isLive && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(party.scheduled_at)}
              </span>
            )}
          </div>
          <Link href={`/watch-parties/${party.id}`}>
            <Button variant={isLive ? 'glow-blue' : 'secondary'} size="xs">
              {isLive ? 'Join' : 'View'}
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
