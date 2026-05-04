'use client';

import { motion } from 'framer-motion';
import { fadeIn } from '@/lib/motion-variants';

interface PageTransitionProps {
  /** Page content to animate in */
  children: React.ReactNode;
  /** Optional additional class names */
  className?: string;
}

export function PageTransition({ children, className }: PageTransitionProps) {
  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}
