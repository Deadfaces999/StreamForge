'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Eye, Trash2, Globe, Lock, AlertCircle } from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatCount, formatDate } from '@/lib/format';
import type { Clip } from '@/types/database';

interface ClipsManagerProps {
  clips: Clip[];
  onRefresh: () => void;
}

export function ClipsManager({ clips, onRefresh }: ClipsManagerProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handlePublish = async (clipId: string) => {
    setPublishingId(clipId);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/clips/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clipId }),
      });
      const data = await res.json() as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        setErrorMessage(data.error ?? 'Failed to publish clip');
      } else {
        onRefresh();
      }
    } catch {
      setErrorMessage('Network error — please try again');
    } finally {
      setPublishingId(null);
    }
  };

  const handleDelete = async (clipId: string) => {
    if (!confirm('Delete this clip? This cannot be undone.')) return;
    setDeletingId(clipId);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/clips/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clipId }),
      });
      const data = await res.json() as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        setErrorMessage(data.error ?? 'Failed to delete clip');
      } else {
        onRefresh();
      }
    } catch {
      setErrorMessage('Network error — please try again');
    } finally {
      setDeletingId(null);
    }
  };

  if (clips.length === 0) {
    return (
      <div className="glass rounded-2xl p-12 text-center">
        <Play className="h-12 w-12 text-white/20 mx-auto mb-4" />
        <p className="text-white/60 font-medium">No clips yet</p>
        <p className="text-white/30 text-sm mt-1">Add your first clip to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {errorMessage && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMessage}
        </div>
      )}

      <AnimatePresence>
        {clips.map((clip) => (
          <motion.div
            key={clip.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass rounded-2xl p-4 flex items-center gap-4"
          >
            {/* Thumbnail */}
            <div className="h-16 w-28 rounded-xl overflow-hidden bg-cosmic shrink-0">
              {clip.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={clip.thumbnail_url} alt={clip.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Play className="h-6 w-6 text-white/20" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-white truncate">{clip.title}</h4>
              <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{formatCount(clip.view_count)}</span>
                <span>{formatDate(clip.created_at)}</span>
              </div>
            </div>

            {/* Status */}
            <div className="shrink-0">
              {clip.is_published ? (
                <Badge variant="free" size="sm" className="flex items-center gap-1">
                  <Globe className="h-3 w-3" />Published
                </Badge>
              ) : (
                <Badge variant="default" size="sm" className="flex items-center gap-1">
                  <Lock className="h-3 w-3" />Draft
                </Badge>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {!clip.is_published && (
                <Button
                  variant="glow-blue"
                  size="xs"
                  loading={publishingId === clip.id}
                  onClick={() => handlePublish(clip.id)}
                >
                  Publish
                </Button>
              )}
              <button
                onClick={() => handleDelete(clip.id)}
                disabled={deletingId === clip.id}
                className={cn(
                  'h-8 w-8 rounded-lg flex items-center justify-center transition-colors',
                  'text-white/30 hover:text-red-400 hover:bg-red-400/10',
                  deletingId === clip.id && 'opacity-50 cursor-not-allowed'
                )}
                aria-label="Delete clip"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
