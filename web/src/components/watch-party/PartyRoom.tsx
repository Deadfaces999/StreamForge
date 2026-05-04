'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { LogOut, Share2, Copy } from 'lucide-react';
import { Button, Badge, Avatar } from '@/components/ui';
import { LiveIndicator } from '@/components/dashboard/LiveIndicator';
import { PartyPlayer } from './PartyPlayer';
import { PartyChat } from './PartyChat';
import { PartyPresence } from './PartyPresence';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/cn';
import { fadeIn } from '@/lib/motion-variants';
import type { WatchPartyWithHost } from '@/types/database';

interface PartyRoomProps {
  party: WatchPartyWithHost;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export function PartyRoom({
  party,
  userId,
  username,
  displayName,
  avatarUrl,
}: PartyRoomProps) {
  const router = useRouter();
  const isHost = party.host_id === userId;
  const supabaseRef = useRef(createClient());

  const handleLeave = useCallback(async () => {
    const supabase = supabaseRef.current;
    await supabase
      .from('watch_party_members')
      .update({ is_present: false, left_at: new Date().toISOString() })
      .eq('party_id', party.id)
      .eq('user_id', userId);
    router.push('/watch-parties');
  }, [party.id, userId, router]);

  const handleCopyInvite = useCallback(() => {
    const url = `${window.location.origin}/watch-parties/${party.id}`;
    navigator.clipboard.writeText(url).catch(() => {
      // Clipboard API not available — silently fail
    });
  }, [party.id]);

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: party.title,
        text: `Join my watch party: ${party.title}`,
        url: `${window.location.origin}/watch-parties/${party.id}`,
      }).catch(() => {
        // Share cancelled or not available
      });
    } else {
      handleCopyInvite();
    }
  }, [party, handleCopyInvite]);

  // Join party on mount
  useEffect(() => {
    const supabase = supabaseRef.current;
    supabase
      .from('watch_party_members')
      .upsert(
        { party_id: party.id, user_id: userId, role: isHost ? 'host' : 'viewer', is_present: true },
        { onConflict: 'party_id,user_id' }
      )
      .then(() => {
        // Participant count is tracked via Realtime presence
      });

    // Leave on page unload
    const handleUnload = () => {
      supabase
        .from('watch_party_members')
        .update({ is_present: false, left_at: new Date().toISOString() })
        .eq('party_id', party.id)
        .eq('user_id', userId);
    };

    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [party.id, userId, isHost]);

  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {/* Room header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            {party.status === 'live' && <LiveIndicator viewerCount={party.current_participant_count} />}
            <Badge
              variant={party.status === 'live' ? 'live' : 'default'}
              size="sm"
              pulse={party.status === 'live'}
            >
              {party.status === 'live' ? 'Live' : party.status === 'ended' ? 'Ended' : 'Scheduled'}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-white truncate">{party.title}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Avatar src={party.host.avatar_url} fallback={party.host.display_name} size="xs" />
            <span className="text-sm text-white/50">
              Hosted by <span className="text-white/70">{party.host.display_name}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Share2 className="h-3.5 w-3.5" />}
            onClick={handleShare}
          >
            Share
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Copy className="h-3.5 w-3.5" />}
            onClick={handleCopyInvite}
          >
            Copy Link
          </Button>
          <Button
            variant="destructive"
            size="sm"
            leftIcon={<LogOut className="h-3.5 w-3.5" />}
            onClick={handleLeave}
          >
            Leave
          </Button>
        </div>
      </div>

      {/* Main layout: player + sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Player — takes 2/3 on desktop */}
        <div className="lg:col-span-2 space-y-4">
          <PartyPlayer party={party} />
          <PartyPresence
            partyId={party.id}
            currentUserId={userId}
            currentUsername={username}
            currentDisplayName={displayName}
            currentAvatarUrl={avatarUrl}
          />
        </div>

        {/* Chat sidebar — 1/3 on desktop */}
        <div className={cn('lg:col-span-1', 'h-[500px] lg:h-[600px]')}>
          <PartyChat
            partyId={party.id}
            currentUserId={userId}
            currentUsername={username}
            currentDisplayName={displayName}
            currentAvatarUrl={avatarUrl}
            disabled={party.status === 'ended'}
          />
        </div>
      </div>

      {/* Invite code */}
      <div className="glass rounded-xl p-3 flex items-center justify-between">
        <span className="text-sm text-white/50">Invite code:</span>
        <span className="font-mono text-sm font-bold text-electric-purple tracking-widest">
          {party.invite_code}
        </span>
      </div>
    </motion.div>
  );
}
