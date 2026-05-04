'use client';

import { motion } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/cn';
import type { ChannelCategory } from '@/types/database';

const CATEGORIES: { value: ChannelCategory | 'all'; label: string; emoji: string }[] = [
  { value: 'all', label: 'All', emoji: '🌐' },
  { value: 'film', label: 'Film', emoji: '🎬' },
  { value: 'tv', label: 'TV', emoji: '📺' },
  { value: 'anime', label: 'Anime', emoji: '⛩️' },
  { value: 'gaming', label: 'Gaming', emoji: '🎮' },
  { value: 'sports', label: 'Sports', emoji: '⚽' },
  { value: 'music', label: 'Music', emoji: '🎵' },
  { value: 'comedy', label: 'Comedy', emoji: '😂' },
  { value: 'documentary', label: 'Documentary', emoji: '🎥' },
  { value: 'news', label: 'News', emoji: '📰' },
  { value: 'education', label: 'Education', emoji: '📚' },
  { value: 'lifestyle', label: 'Lifestyle', emoji: '✨' },
  { value: 'other', label: 'Other', emoji: '🎭' },
];

interface CategoryPillsProps {
  selected?: string;
  className?: string;
}

export function CategoryPills({ selected = 'all', className }: CategoryPillsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSelect = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') {
      params.delete('category');
    } else {
      params.set('category', value);
    }
    router.push(`/explore?${params.toString()}`);
  };

  return (
    <div className={cn('flex gap-2 overflow-x-auto no-scrollbar pb-1', className)}>
      {CATEGORIES.map(({ value, label, emoji }) => {
        const isActive = selected === value || (value === 'all' && !selected);
        return (
          <motion.button
            key={value}
            onClick={() => handleSelect(value)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              'shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-electric-purple text-white shadow-[0_0_15px_rgba(123,77,255,0.4)]'
                : 'glass text-white/60 hover:text-white hover:bg-white/10'
            )}
          >
            <span>{emoji}</span>
            <span>{label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
