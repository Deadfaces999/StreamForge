'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import type { ColorVariant, SizeVariant } from '@/types/ui';

const sizeMap: Record<Exclude<SizeVariant, 'xs' | 'xl'>, string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

const colorMap: Record<ColorVariant, string> = {
  purple: 'text-electric-purple',
  blue:   'text-neon-blue',
  pink:   'text-plasma-pink',
  teal:   'text-[#00FFB3]',
  white:  'text-white',
};

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: ColorVariant;
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
  'aria-label'?: string;
}

export function Spinner({
  size = 'md',
  color = 'purple',
  className,
  'aria-hidden': ariaHidden,
  'aria-label': ariaLabel = 'Loading',
}: SpinnerProps) {
  return (
    <motion.svg
      role="status"
      aria-label={ariaHidden ? undefined : ariaLabel}
      aria-hidden={ariaHidden}
      className={cn(sizeMap[size], colorMap[color], className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, ease: 'linear', repeat: Infinity }}
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </motion.svg>
  );
}
