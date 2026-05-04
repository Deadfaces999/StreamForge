'use client';

import { useState } from 'react';
import { motion, Reorder } from 'framer-motion';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Z_INDEX } from '@/lib/tokens';
import { usePortalStore } from '@/lib/stores/portal.store';
import { useAuthStore } from '@/lib/stores/auth.store';
import { usePortals } from '@/hooks/usePortals';
import { PortalIcon } from './PortalIcon';
import { AddPortalModal } from './AddPortalModal';
import type { Portal } from '@/types/database';

interface PortalBarProps {
  className?: string;
}

const DEFAULT_PORTALS: Portal[] = [
  {
    id: 'default-streaming',
    user_id: '',
    type: 'streaming',
    label: 'Streaming',
    icon_url: null,
    color: '#00D4FF',
    target_id: null,
    target_url: '/explore?type=streaming',
    position: 0,
    is_active: true,
    created_at: '',
  },
  {
    id: 'default-channels',
    user_id: '',
    type: 'channel',
    label: 'Channels',
    icon_url: null,
    color: '#FF3AF2',
    target_id: null,
    target_url: '/channels',
    position: 1,
    is_active: true,
    created_at: '',
  },
  {
    id: 'default-networks',
    user_id: '',
    type: 'network',
    label: 'Networks',
    icon_url: null,
    color: '#7B4DFF',
    target_id: null,
    target_url: '/networks',
    position: 2,
    is_active: true,
    created_at: '',
  },
  {
    id: 'default-community',
    user_id: '',
    type: 'community',
    label: 'Community',
    icon_url: null,
    color: '#00FFB3',
    target_id: null,
    target_url: '/community',
    position: 3,
    is_active: true,
    created_at: '',
  },
];

export function PortalBar({ className }: PortalBarProps) {
  const { isAuthenticated } = useAuthStore();
  const {
    portals,
    activePortal,
    isAddModalOpen,
    setActivePortal,
    setTransitioning,
    setTransitionOrigin,
    setAddModalOpen,
    setPortals,
  } = usePortalStore();
  const { addPortal, removePortal, persistOrder } = usePortals();
  const [isDragging, setIsDragging] = useState(false);

  const handleActivate = (portal: Portal, origin: { x: number; y: number }) => {
    setActivePortal(portal);
    setTransitionOrigin(origin);
    setTransitioning(true);
  };

  const handleReorderEnd = (reordered: Portal[]) => {
    const updated = reordered.map((p, i) => ({ ...p, position: i }));
    setPortals(updated);
    setIsDragging(false);
    persistOrder(updated);
  };

  const displayPortals = isAuthenticated ? portals : DEFAULT_PORTALS;

  return (
    <>
      {/* ── DESKTOP: Fixed left strip ── */}
      <motion.aside
        className={cn(
          'fixed left-0 top-0 h-full hidden lg:flex flex-col items-center py-6 gap-4',
          'glass-dark border-r border-white/5',
          className
        )}
        style={{ width: 72, zIndex: Z_INDEX.portalBar }}
        initial={{ x: -72, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.2 }}
      >
        {/* Logo mark */}
        <div className="mb-2">
          <motion.div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-gradient font-black text-sm"
            style={{
              background: 'linear-gradient(135deg, #7B4DFF20, #00D4FF20)',
              border: '1px solid rgba(123,77,255,0.3)',
            }}
            whileHover={{ scale: 1.1 }}
          >
            SF
          </motion.div>
        </div>

        {/* Divider */}
        <div className="w-8 h-px bg-white/10" />

        {/* Portal icons — reorderable when authenticated */}
        {isAuthenticated ? (
          <Reorder.Group
            axis="y"
            values={portals}
            onReorder={handleReorderEnd}
            className="flex flex-col items-center gap-3 flex-1 overflow-y-auto no-scrollbar py-1"
          >
            {portals.map((portal, index) => (
              <Reorder.Item
                key={portal.id}
                value={portal}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={() => setIsDragging(false)}
                className="cursor-grab active:cursor-grabbing"
              >
                <PortalIcon
                  portal={portal}
                  index={index}
                  isActive={activePortal?.id === portal.id}
                  onActivate={handleActivate}
                  onRemove={removePortal}
                  isDragging={isDragging}
                />
              </Reorder.Item>
            ))}
          </Reorder.Group>
        ) : (
          <div className="flex flex-col items-center gap-3 flex-1 overflow-y-auto no-scrollbar py-1">
            {DEFAULT_PORTALS.map((portal, index) => (
              <PortalIcon
                key={portal.id}
                portal={portal}
                index={index}
                isActive={activePortal?.id === portal.id}
                onActivate={handleActivate}
                isDragging={false}
              />
            ))}
          </div>
        )}

        {/* Divider */}
        <div className="w-8 h-px bg-white/10" />

        {/* Add portal button */}
        {isAuthenticated && (
          <motion.button
            onClick={() => setAddModalOpen(true)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={cn(
              'w-11 h-11 rounded-full flex items-center justify-center',
              'border-2 border-dashed border-white/20 text-white/30',
              'hover:border-electric-purple/60 hover:text-electric-purple',
              'transition-colors duration-200'
            )}
            aria-label="Add new portal"
          >
            <Plus className="h-5 w-5" />
          </motion.button>
        )}
      </motion.aside>

      {/* ── MOBILE: Fixed bottom bar ── */}
      <motion.div
        className={cn(
          'fixed bottom-0 left-0 right-0 lg:hidden',
          'glass-dark border-t border-white/5',
          'flex items-center px-4 gap-3 overflow-x-auto no-scrollbar'
        )}
        style={{ height: 72, zIndex: Z_INDEX.portalBar }}
        initial={{ y: 72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.2 }}
      >
        {displayPortals.map((portal, index) => (
          <div key={portal.id} className="shrink-0">
            <PortalIcon
              portal={portal}
              index={index}
              isActive={activePortal?.id === portal.id}
              onActivate={handleActivate}
              onRemove={isAuthenticated ? removePortal : undefined}
              isDragging={false}
            />
          </div>
        ))}

        {isAuthenticated && (
          <motion.button
            onClick={() => setAddModalOpen(true)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={cn(
              'shrink-0 w-11 h-11 rounded-full flex items-center justify-center',
              'border-2 border-dashed border-white/20 text-white/30',
              'hover:border-electric-purple/60 hover:text-electric-purple',
              'transition-colors duration-200'
            )}
            aria-label="Add new portal"
          >
            <Plus className="h-5 w-5" />
          </motion.button>
        )}
      </motion.div>

      {/* Add Portal Modal */}
      <AddPortalModal
        isOpen={isAddModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={addPortal}
      />
    </>
  );
}
