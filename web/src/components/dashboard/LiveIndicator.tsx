'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface LiveIndicatorProps {
  viewerCount?: number;
  size?: 'sm' | 'md';
  className?: string;
}

function formatViewerCount(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return count.toString();
}

export function LiveIndicator({ viewerCount, size = 'md', className }: LiveIndicatorProps) {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div className="relative flex items-center justify-center">
        <motion.span
          className={cn(
            'absolute rounded-full bg-red-500 opacity-75',
            size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5'
          )}
          animate={{ scale: [1, 1.8, 1], opacity: [0.75, 0, 0.75] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <span
          className={cn(
            'relative rounded-full bg-red-500',
            size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5'
          )}
        />
      </div>
      <span
        className={cn(
          'font-bold uppercase tracking-wider text-red-400',
          size === 'sm' ? 'text-[10px]' : 'text-xs'
        )}
      >
        LIVE
      </span>
      {viewerCount !== undefined && viewerCount > 0 && (
        <span className={cn('text-white/50', size === 'sm' ? 'text-[10px]' : 'text-xs')}>
          {formatViewerCount(viewerCount)} watching
        </span>
      )}
    </div>
  );
}
