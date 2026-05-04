'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { staggerContainer } from '@/lib/motion-variants';

interface HorizontalScrollProps {
  children: React.ReactNode;
  className?: string;
  gap?: 'sm' | 'md' | 'lg';
}

const gapMap = { sm: 'gap-3', md: 'gap-4', lg: 'gap-6' };

export function HorizontalScroll({ children, className, gap = 'md' }: HorizontalScrollProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className={cn(
        'flex overflow-x-auto no-scrollbar pb-2',
        gapMap[gap],
        className
      )}
    >
      {children}
    </motion.div>
  );
}
