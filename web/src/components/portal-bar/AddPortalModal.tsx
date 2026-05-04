'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Network, Tv, Users, Link as LinkIcon } from 'lucide-react';
import { Button, GlassPanel } from '@/components/ui';
import { cn } from '@/lib/cn';
import { PORTAL_COLORS } from '@/lib/tokens';
import { scaleIn } from '@/lib/motion-variants';
import type { PortalType, CreatePortalInput } from '@/types/database';

interface PortalTypeOption {
  type: PortalType;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

const PORTAL_TYPE_OPTIONS: PortalTypeOption[] = [
  {
    type: 'streaming',
    label: 'Streaming Service',
    description: 'Netflix, Disney+, etc.',
    icon: Play,
    color: PORTAL_COLORS.streaming,
  },
  {
    type: 'network',
    label: 'Creator Network',
    description: 'Multi-channel networks',
    icon: Network,
    color: PORTAL_COLORS.network,
  },
  {
    type: 'channel',
    label: 'Creator Channel',
    description: 'Individual channels',
    icon: Tv,
    color: PORTAL_COLORS.channel,
  },
  {
    type: 'community',
    label: 'Community',
    description: 'Fan communities',
    icon: Users,
    color: PORTAL_COLORS.community,
  },
];

const PRESET_COLORS = [
  PORTAL_COLORS.streaming,
  PORTAL_COLORS.network,
  PORTAL_COLORS.channel,
  PORTAL_COLORS.community,
  '#FF6B35',
  '#FFD700',
  '#00FF88',
  '#FF1493',
];

interface AddPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (input: CreatePortalInput) => Promise<boolean>;
}

export function AddPortalModal({ isOpen, onClose, onAdd }: AddPortalModalProps) {
  const [selectedType, setSelectedType] = useState<PortalType>('streaming');
  const [label, setLabel] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>(PORTAL_COLORS.streaming);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTypeSelect = (type: PortalType) => {
    setSelectedType(type);
    setSelectedColor(PORTAL_COLORS[type]);
  };

  const handleSubmit = async () => {
    if (!label.trim()) {
      setError('Please enter a label for this portal');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const input: CreatePortalInput = {
        type: selectedType,
        label: label.trim(),
        color: selectedColor,
        target_url: targetUrl.trim() || undefined,
      };

      const success = await onAdd(input);
      if (success) {
        // Reset form
        setLabel('');
        setTargetUrl('');
        setSelectedType('streaming');
        setSelectedColor(PORTAL_COLORS.streaming);
        onClose();
      } else {
        setError('Failed to add portal. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = useCallback(() => {
    setError(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            style={{ zIndex: 69 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 flex items-center justify-center p-4 pointer-events-none"
            style={{ zIndex: 70 }}
          >
            <motion.div
              className="pointer-events-auto w-full max-w-md"
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-portal-title"
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              <GlassPanel strength="strong" className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 id="add-portal-title" className="text-lg font-bold text-white">Add Portal</h3>
                    <p className="text-sm text-white/40">Open a new world</p>
                  </div>
                  <button
                    onClick={handleClose}
                    className="h-8 w-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                    aria-label="Close modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Portal type selector */}
                <div className="mb-5">
                  <label className="text-sm font-medium text-white/60 mb-2 block">
                    Portal Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PORTAL_TYPE_OPTIONS.map(
                      ({ type, label: typeLabel, description, icon: Icon, color }) => (
                        <motion.button
                          key={type}
                          type="button"
                          onClick={() => handleTypeSelect(type)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={cn(
                            'flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-200',
                            selectedType === type
                              ? 'border-opacity-60 bg-opacity-10'
                              : 'border-white/10 bg-white/5 hover:border-white/20'
                          )}
                          style={
                            selectedType === type
                              ? {
                                  borderColor: `${color}99`,
                                  backgroundColor: `${color}15`,
                                  boxShadow: `0 0 12px ${color}30`,
                                }
                              : {}
                          }
                        >
                          <div
                            className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${color}20` }}
                          >
                            <Icon className="h-4 w-4" style={{ color }} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{typeLabel}</p>
                            <p className="text-[10px] text-white/40 truncate">{description}</p>
                          </div>
                        </motion.button>
                      )
                    )}
                  </div>
                </div>

                {/* Label */}
                <div className="mb-4">
                  <label className="text-sm font-medium text-white/60 mb-1.5 block">Label</label>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    autoFocus
                    placeholder="e.g. Netflix, My Channel..."
                    maxLength={30}
                    className={cn(
                      'w-full h-10 px-3 rounded-xl bg-white/5 border text-white text-sm placeholder:text-white/20',
                      'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50',
                      'transition-all duration-200',
                      error && !label.trim() ? 'border-red-500/50' : 'border-white/10'
                    )}
                  />
                </div>

                {/* URL (optional) */}
                <div className="mb-4">
                  <label className="text-sm font-medium text-white/60 mb-1.5 block">
                    URL <span className="text-white/30 font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/30" />
                    <input
                      type="url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="https://..."
                      className={cn(
                        'w-full h-10 pl-8 pr-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-white/20',
                        'focus:outline-none focus:ring-2 focus:ring-electric-purple/50 focus:border-electric-purple/50',
                        'transition-all duration-200'
                      )}
                    />
                  </div>
                </div>

                {/* Color picker */}
                <div className="mb-5">
                  <label className="text-sm font-medium text-white/60 mb-2 block">Color</label>
                  <div className="flex gap-2 flex-wrap">
                    {PRESET_COLORS.map((color) => (
                      <motion.button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        className="h-7 w-7 rounded-full border-2 transition-all duration-200"
                        style={{
                          backgroundColor: color,
                          borderColor: selectedColor === color ? '#ffffff' : 'transparent',
                          boxShadow: selectedColor === color ? `0 0 8px ${color}` : 'none',
                        }}
                        aria-label={`Select color ${color}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Error */}
                {error && <p className="text-xs text-red-400 mb-4">{error}</p>}

                {/* Actions */}
                <div className="flex gap-3">
                  <Button variant="ghost" size="md" className="flex-1" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button
                    variant="glow"
                    size="md"
                    className="flex-1"
                    loading={isSubmitting}
                    onClick={handleSubmit}
                  >
                    Add Portal
                  </Button>
                </div>
              </GlassPanel>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
