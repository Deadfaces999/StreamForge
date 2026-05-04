'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { Avatar, Badge } from '@/components/ui';
import { LiveIndicator } from '@/components/dashboard/LiveIndicator';
import { cn } from '@/lib/cn';
import { fadeIn } from '@/lib/motion-variants';
import { formatCount } from '@/lib/format';
import type { ChannelFull } from '@/types/database';

interface ChannelCardProps {
  channel: ChannelFull;
  size?: 'sm' | 'md' | 'lg';
  showNetwork?: boolean;
  className?: string;
}

const sizeConfig = {
  sm: { width: 'w-48', titleSize: 'text-sm', thumbHeight: 'h-28' },
  md: { width: 'w-64', titleSize: 'text-base', thumbHeight: 'h-36' },
  lg: { width: 'w-80', titleSize: 'text-lg', thumbHeight: 'h-44' },
};

export function ChannelCard({
  channel,
  size = 'md',
  showNetwork = false,
  className,
}: ChannelCardProps) {
  const config = sizeConfig[size];

  return (
    <motion.div
      variants={fadeIn}
      className={cn('shrink-0 group cursor-pointer', config.width, className)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <Link href={`/channels/${channel.slug}`} className="block">
        {/* Thumbnail */}
        <div className={cn('relative rounded-xl overflow-hidden', config.thumbHeight)}>
          {channel.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={channel.thumbnail_url}
              alt={channel.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #7B4DFF20, #00D4FF10)',
              }}
            >
              <span className="text-3xl font-black text-white/20">
                {channel.name.charAt(0)}
              </span>
            </div>
          )}

          {/* Live badge */}
          {channel.is_live && (
            <div className="absolute top-2 left-2">
              <LiveIndicator viewerCount={channel.live_viewer_count} size="sm" />
            </div>
          )}

          {/* Category badge */}
          <div className="absolute top-2 right-2">
            <Badge
              variant="default"
              size="sm"
              className="capitalize bg-black/60 backdrop-blur-sm"
            >
              {channel.category}
            </Badge>
          </div>

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-electric-purple/0 group-hover:bg-electric-purple/10 transition-colors duration-300" />
        </div>

        {/* Info */}
        <div className="mt-3 space-y-1.5">
          <div className="flex items-start gap-2">
            <Avatar
              src={channel.owner.avatar_url}
              fallback={channel.owner.display_name}
              size="xs"
              className="mt-0.5 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h3
                className={cn(
                  'font-semibold text-white truncate leading-tight',
                  config.titleSize
                )}
              >
                {channel.name}
              </h3>
              <p className="text-xs text-white/40 truncate">
                @{channel.owner.username}
                {channel.owner.is_verified && (
                  <span className="ml-1 text-neon-blue">✓</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-xs text-white/40">
              <Users className="h-3 w-3" />
              {formatCount(channel.subscriber_count)}
            </span>
            {showNetwork && channel.network && (
              <span className="text-xs text-electric-purple truncate max-w-[100px]">
                {channel.network.name}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
