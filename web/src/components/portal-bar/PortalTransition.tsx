'use client';

import { useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { usePortalStore } from '@/lib/stores/portal.store';
import { Z_INDEX } from '@/lib/tokens';

export function PortalTransition() {
  const router = useRouter();
  const { isTransitioning, activePortal, transitionOrigin, setTransitioning, setActivePortal } =
    usePortalStore();
  const hasNavigated = useRef(false);
  const expandSize = useMemo(
    () =>
      typeof window !== 'undefined'
        ? Math.max(window.innerWidth, window.innerHeight) * 3
        : 3000,
    []
  );

  useEffect(() => {
    if (!isTransitioning || !activePortal || hasNavigated.current) return;

    hasNavigated.current = true;

    // Determine destination URL
    let destination = '/';
    if (activePortal.target_url) {
      destination = activePortal.target_url;
    } else if (activePortal.target_id) {
      if (activePortal.type === 'channel') destination = `/channels/${activePortal.target_id}`;
      else if (activePortal.type === 'network') destination = `/networks/${activePortal.target_id}`;
      else if (activePortal.type === 'community') destination = `/community/${activePortal.target_id}`;
    } else {
      if (activePortal.type === 'streaming') destination = '/explore?type=streaming';
      else if (activePortal.type === 'network') destination = '/networks';
      else if (activePortal.type === 'channel') destination = '/channels';
      else if (activePortal.type === 'community') destination = '/community';
    }

    const timer = setTimeout(() => {
      hasNavigated.current = false;
      setTransitioning(false);
      setActivePortal(null);
      router.push(destination);
    }, 700);

    return () => clearTimeout(timer);
  }, [isTransitioning, activePortal, setTransitioning, setActivePortal, router]);

  const color = activePortal?.color ?? '#7B4DFF';
  const origin = transitionOrigin ?? { x: 0, y: 0 };

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          className="fixed inset-0 pointer-events-none"
          style={{ zIndex: Z_INDEX.portalTransition }}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Expanding circle from portal origin */}
          <motion.div
            className="absolute rounded-full"
            style={{
              background: `radial-gradient(circle, ${color}FF 0%, ${color}CC 40%, ${color}88 100%)`,
              left: origin.x,
              top: origin.y,
              translateX: '-50%',
              translateY: '-50%',
            }}
            initial={{ width: 52, height: 52, opacity: 1 }}
            animate={{
              width: expandSize,
              height: expandSize,
              opacity: [1, 1, 0],
            }}
            transition={{
              duration: 0.7,
              ease: [0.76, 0, 0.24, 1],
              opacity: { times: [0, 0.7, 1], duration: 0.7 },
            }}
          />

          {/* Radial light burst */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at ${origin.x}px ${origin.y}px, ${color}33 0%, transparent 60%)`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.7, times: [0, 0.3, 1] }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
