'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Play, Eye } from 'lucide-react';
import { cn } from '@/lib/cn';
import { fadeIn } from '@/lib/motion-variants';
import { formatDuration, formatCount } from '@/lib/format';
import type { ClipWithChannel } from '@/types/database';

interface ClipCardProps {
  clip: ClipWithChannel;
  size?: 'sm' | 'md';
  className?: string;
}

const sizeConfig = {
  sm: { width: 'w-48', thumbHeight: 'h-28', titleSize: 'text-xs' },
  md: { width: 'w-64', thumbHeight: 'h-36', titleSize: 'text-sm' },
};

export function ClipCard({ clip, size = 'md', className }: ClipCardProps) {
  const config = sizeConfig[size];

  return (
    <motion.div
      variants={fadeIn}
      className={cn('shrink-0 group cursor-pointer', config.width, className)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <Link href={`/clips/${clip.id}`} className="block">
        {/* Thumbnail */}
        <div className={cn('relative rounded-xl overflow-hidden bg-cosmic', config.thumbHeight)}>
          {clip.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={clip.thumbnail_url}
              alt={clip.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cosmic to-midnight">
              <Play className="h-8 w-8 text-white/20" />
            </div>
          )}

          {/* Play overlay on hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/40">
            <div className="h-12 w-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Play className="h-5 w-5 text-white fill-white" />
            </div>
          </div>

          {/* Duration */}
          {clip.duration_seconds > 0 && (
            <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono">
              {formatDuration(clip.duration_seconds)}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-2 space-y-1">
          <h3
            className={cn(
              'font-medium text-white line-clamp-2 leading-snug',
              config.titleSize
            )}
          >
            {clip.title}
          </h3>
          <div className="flex items-center justify-between text-[11px] text-white/40">
            <span className="truncate">{clip.channel.name}</span>
            <span className="flex items-center gap-1 shrink-0 ml-2">
              <Eye className="h-3 w-3" />
              {formatCount(clip.view_count)}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
