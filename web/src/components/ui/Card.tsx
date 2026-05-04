'use client';

import { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/cn';
import { SHADOWS } from '@/lib/tokens';
import type { ColorVariant } from '@/types/ui';

const glowMap: Record<ColorVariant, string> = {
  purple: 'hover:shadow-[0_0_20px_rgba(123,77,255,0.3)]',
  blue:   'hover:shadow-[0_0_20px_rgba(0,212,255,0.3)]',
  pink:   'hover:shadow-[0_0_20px_rgba(255,58,242,0.3)]',
  teal:   'hover:shadow-[0_0_20px_rgba(0,255,179,0.3)]',
  white:  'hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]',
};

export interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  variant?: 'default' | 'glass' | 'elevated' | 'bordered';
  hover?: boolean;
  glow?: ColorVariant;
  children?: React.ReactNode;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      hover = false,
      glow,
      children,
      onClick,
      animate,
      initial,
      exit,
      whileHover: whileHoverProp,
      whileTap,
      variants,
      transition,
      style,
      // Strip remaining motion-only props so the plain <div> branch is type-safe
      drag: _drag,
      dragConstraints: _dragConstraints,
      dragElastic: _dragElastic,
      dragMomentum: _dragMomentum,
      dragTransition: _dragTransition,
      layoutId: _layoutId,
      layout: _layout,
      onAnimationStart: _onAnimationStart,
      onAnimationComplete: _onAnimationComplete,
      onUpdate: _onUpdate,
      ...rest
    },
    ref
  ) => {
    const baseClasses = cn(
      'rounded-2xl overflow-hidden transition-colors duration-200',
      {
        'bg-cosmic border border-white/5': variant === 'default',
        glass: variant === 'glass',
        'glass-strong shadow-float': variant === 'elevated',
        'border border-white/10 bg-transparent': variant === 'bordered',
      },
      hover && 'cursor-pointer',
      glow && glowMap[glow],
      className
    );

    if (hover || onClick || animate || initial || variants) {
      return (
        <motion.div
          ref={ref}
          className={baseClasses}
          style={style}
          onClick={onClick}
          animate={animate}
          initial={initial}
          exit={exit}
          whileHover={whileHoverProp ?? (hover ? { y: -4, boxShadow: SHADOWS.float } : undefined)}
          whileTap={whileTap}
          variants={variants}
          transition={transition}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div
        ref={ref}
        className={baseClasses}
        style={style as React.CSSProperties}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export { Card };
