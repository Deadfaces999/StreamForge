import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import type { ColorVariant } from '@/types/ui';

const strengthMap = {
  light:  'backdrop-blur-sm bg-white/[0.03] border border-white/[0.06]',
  medium: 'backdrop-blur-md bg-white/[0.05] border border-white/[0.10]',
  strong: 'backdrop-blur-xl bg-white/[0.08] border border-white/[0.15]',
};

const glowBorderMap: Record<ColorVariant, string> = {
  purple: 'border-electric-purple/30',
  blue:   'border-neon-blue/30',
  pink:   'border-plasma-pink/30',
  teal:   'border-[#00FFB3]/30',
  white:  'border-white/30',
};

const roundedMap = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
  full: 'rounded-full',
};

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  strength?: 'light' | 'medium' | 'strong';
  glow?: ColorVariant;
  rounded?: keyof typeof roundedMap;
}

const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, strength = 'medium', glow, rounded = '2xl', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          strengthMap[strength],
          roundedMap[rounded],
          glow && glowBorderMap[glow],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassPanel.displayName = 'GlassPanel';

export { GlassPanel };
