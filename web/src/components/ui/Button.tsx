'use client';

import { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import { Spinner } from './Spinner';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-purple focus-visible:ring-offset-2 focus-visible:ring-offset-midnight disabled:pointer-events-none disabled:opacity-40 select-none cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-electric-purple text-white hover:bg-[#6a3de8] active:bg-[#5a2fd4]',
        secondary:
          'glass text-white hover:bg-white/10 active:bg-white/5',
        ghost:
          'text-white/70 hover:text-white hover:bg-white/5 active:bg-white/10',
        outline:
          'border border-white/20 text-white hover:border-white/40 hover:bg-white/5',
        glow:
          'bg-electric-purple text-white shadow-[0_0_20px_rgba(123,77,255,0.5)] hover:shadow-[0_0_30px_rgba(123,77,255,0.7)] hover:bg-[#6a3de8]',
        'glow-blue':
          'bg-neon-blue/20 text-neon-blue border border-neon-blue/40 shadow-[0_0_15px_rgba(0,212,255,0.3)] hover:bg-neon-blue/30 hover:shadow-[0_0_25px_rgba(0,212,255,0.5)]',
        'glow-pink':
          'bg-plasma-pink/20 text-plasma-pink border border-plasma-pink/40 shadow-[0_0_15px_rgba(255,58,242,0.3)] hover:bg-plasma-pink/30 hover:shadow-[0_0_25px_rgba(255,58,242,0.5)]',
        destructive:
          'bg-red-600/20 text-red-400 border border-red-500/40 hover:bg-red-600/30',
      },
      size: {
        xs: 'h-7 px-3 text-xs rounded-md',
        sm: 'h-8 px-4 text-sm rounded-lg',
        md: 'h-10 px-5 text-sm rounded-xl',
        lg: 'h-12 px-6 text-base rounded-xl',
        xl: 'h-14 px-8 text-lg rounded-2xl',
        icon: 'h-10 w-10 rounded-xl',
        'icon-sm': 'h-8 w-8 rounded-lg',
        'icon-lg': 'h-12 w-12 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      loading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled ?? loading}
        aria-busy={loading || undefined}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        {...props}
      >
        {loading ? (
          <>
            <Spinner size="sm" aria-hidden="true" />
            <span className="sr-only">Loading</span>
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
