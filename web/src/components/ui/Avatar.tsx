import { cn } from '@/lib/cn';
import type { ColorVariant, SizeVariant } from '@/types/ui';

const sizeMap: Record<SizeVariant, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

const ringMap: Record<ColorVariant, string> = {
  purple: 'ring-2 ring-electric-purple ring-offset-2 ring-offset-midnight',
  blue:   'ring-2 ring-neon-blue ring-offset-2 ring-offset-midnight',
  pink:   'ring-2 ring-plasma-pink ring-offset-2 ring-offset-midnight',
  teal:   'ring-2 ring-[#00FFB3] ring-offset-2 ring-offset-midnight',
  white:  'ring-2 ring-white ring-offset-2 ring-offset-midnight',
};

export interface AvatarProps {
  src?: string | null;
  fallback: string;
  size?: SizeVariant;
  ring?: ColorVariant;
  online?: boolean;
  className?: string;
  alt?: string;
}

export function Avatar({
  src,
  fallback,
  size = 'md',
  ring,
  online = false,
  className,
  alt = 'Avatar',
}: AvatarProps) {
  const initials = fallback.includes(' ')
    ? fallback.split(' ').filter(Boolean).map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : fallback.toUpperCase().slice(0, 2);

  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      <div
        className={cn(
          'rounded-full overflow-hidden flex items-center justify-center font-semibold',
          'bg-gradient-to-br from-electric-purple to-neon-blue text-white',
          sizeMap[size],
          ring && ringMap[ring]
        )}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} className="h-full w-full object-cover" />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-400 ring-2 ring-midnight" />
      )}
    </div>
  );
}
