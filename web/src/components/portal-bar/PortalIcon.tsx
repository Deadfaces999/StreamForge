'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Network, Tv, Users, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { PORTAL_COLORS } from '@/lib/tokens';
import type { Portal, PortalType } from '@/types/database';

const TYPE_ICONS: Record<PortalType, React.ElementType> = {
  streaming: Play,
  network: Network,
  channel: Tv,
  community: Users,
};

function getPortalColor(portal: Portal): string {
  return portal.color || PORTAL_COLORS[portal.type];
}

interface PortalIconProps {
  portal: Portal;
  index: number;
  isActive: boolean;
  onActivate: (portal: Portal, origin: { x: number; y: number }) => void;
  onRemove?: (portalId: string) => void;
  isDragging?: boolean;
}

export function PortalIcon({
  portal,
  index,
  isActive,
  onActivate,
  onRemove,
  isDragging = false,
}: PortalIconProps) {
  const ref = useRef<HTMLDivElement>(null);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [showRemove, setShowRemove] = useState(false);
  const color = getPortalColor(portal);
  const Icon = TYPE_ICONS[portal.type];

  useEffect(() => {
    return () => {
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (!ref.current || isDragging) return;
    const rect = ref.current.getBoundingClientRect();
    const origin = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    onActivate(portal, origin);
  };

  const handleLongPress = () => {
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    setShowRemove(true);
    removeTimerRef.current = setTimeout(() => setShowRemove(false), 3000);
  };

  return (
    <motion.div
      ref={ref}
      className="relative flex items-center justify-center"
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay: index * 0.06,
        duration: 0.4,
        ease: [0.34, 1.56, 0.64, 1],
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onContextMenu={(e) => {
        e.preventDefault();
        handleLongPress();
      }}
    >
      {/* Outer ripple ring — appears on hover */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="absolute rounded-full pointer-events-none"
            style={{ borderColor: color, borderWidth: 1.5, borderStyle: 'solid' }}
            initial={{ width: 52, height: 52, opacity: 0.8 }}
            animate={{ width: 76, height: 76, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      {/* Second ripple — staggered */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="absolute rounded-full pointer-events-none"
            style={{ borderColor: color, borderWidth: 1, borderStyle: 'solid' }}
            initial={{ width: 52, height: 52, opacity: 0.5 }}
            animate={{ width: 90, height: 90, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
          />
        )}
      </AnimatePresence>

      {/* Continuous pulse glow ring */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 52,
          height: 52,
          boxShadow: `0 0 ${isHovered ? 24 : 12}px ${color}${isHovered ? 'CC' : '66'}`,
        }}
        animate={{
          boxShadow: [
            `0 0 12px ${color}44`,
            `0 0 20px ${color}88`,
            `0 0 12px ${color}44`,
          ],
        }}
        transition={{
          duration: 2 + index * 0.3,
          ease: 'easeInOut',
          repeat: Infinity,
          delay: index * 0.2,
        }}
      />

      {/* Main portal circle */}
      <motion.button
        className={cn(
          'relative rounded-full flex items-center justify-center',
          'cursor-pointer select-none outline-none',
          'border-2 transition-colors duration-200',
          isActive && 'ring-2 ring-white ring-offset-2 ring-offset-midnight'
        )}
        style={{
          width: 52,
          height: 52,
          background: `radial-gradient(circle at 35% 35%, ${color}40, ${color}15)`,
          borderColor: `${color}60`,
          boxShadow: isHovered
            ? `0 0 30px ${color}80, inset 0 0 20px ${color}20`
            : `0 0 15px ${color}40, inset 0 0 10px ${color}10`,
        }}
        onClick={handleClick}
        whileHover={{ scale: 1.18 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        aria-label={`Open ${portal.label} portal`}
      >
        {/* Icon or custom image */}
        {portal.icon_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={portal.icon_url}
            alt={portal.label}
            className="w-6 h-6 rounded-full object-cover"
          />
        ) : (
          <Icon
            className="w-5 h-5 transition-colors duration-200"
            style={{ color: isHovered ? '#ffffff' : color }}
          />
        )}

        {/* Active indicator dot */}
        {isActive && (
          <motion.div
            className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-white border-2 border-midnight"
            layoutId="active-portal-dot"
          />
        )}
      </motion.button>

      {/* Tooltip — desktop (right side) */}
      <AnimatePresence>
        {isHovered && !isDragging && (
          <motion.div
            className="absolute left-full ml-3 px-2.5 py-1 rounded-lg glass-dark text-xs font-medium text-white whitespace-nowrap pointer-events-none z-50 hidden lg:block"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.15 }}
          >
            {portal.label}
            <div
              className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent"
              style={{ borderRightColor: 'rgba(15,15,20,0.8)' }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile tooltip — appears above */}
      <AnimatePresence>
        {isHovered && !isDragging && (
          <motion.div
            className="absolute bottom-full mb-2 px-2.5 py-1 rounded-lg glass-dark text-xs font-medium text-white whitespace-nowrap pointer-events-none z-50 lg:hidden"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
          >
            {portal.label}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Remove button (long press / right click) */}
      <AnimatePresence>
        {showRemove && onRemove && (
          <motion.button
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center z-10"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            onClick={(e) => {
              e.stopPropagation();
              onRemove(portal.id);
              setShowRemove(false);
            }}
            aria-label={`Remove ${portal.label} portal`}
          >
            <X className="w-3 h-3 text-white" />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
