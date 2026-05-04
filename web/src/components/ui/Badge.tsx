import { cn } from '@/lib/cn';
import { cva, type VariantProps } from 'class-variance-authority';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 font-semibold tracking-wide uppercase',
  {
    variants: {
      variant: {
        default: 'bg-white/10 text-white/70 border border-white/10',
        live: 'bg-red-500/20 text-red-400 border border-red-500/40',
        new: 'bg-neon-blue/20 text-neon-blue border border-neon-blue/40',
        vip: 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-400 border border-yellow-500/40',
        premium: 'bg-electric-purple/20 text-electric-purple border border-electric-purple/40',
        free: 'bg-green-500/20 text-green-400 border border-green-500/40',
        creator: 'bg-plasma-pink/20 text-plasma-pink border border-plasma-pink/40',
      },
      size: {
        sm: 'text-[10px] px-2 py-0.5 rounded-md',
        md: 'text-xs px-2.5 py-1 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'sm',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  pulse?: boolean;
}

export function Badge({ className, variant, size, pulse = false, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size, className }))} {...props}>
      {variant === 'live' && pulse && (
        <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
        </span>
      )}
      {children}
    </span>
  );
}
