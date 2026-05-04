'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Avatar, GlassPanel } from '@/components/ui';
import { Users } from 'lucide-react';

interface PresenceUser {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  joinedAt: string;
}

interface PartyPresenceProps {
  partyId: string;
  currentUserId: string;
  currentUsername: string;
  currentDisplayName: string;
  currentAvatarUrl: string | null;
}

/** Runtime type guard for presence payloads — prevents unsafe casts. */
function isPresenceUser(u: unknown): u is PresenceUser {
  return (
    typeof u === 'object' &&
    u !== null &&
    'userId' in u &&
    'username' in u &&
    'displayName' in u &&
    typeof (u as Record<string, unknown>).userId === 'string'
  );
}

export function PartyPresence({
  partyId,
  currentUserId,
  currentUsername,
  currentDisplayName,
  currentAvatarUrl,
}: PartyPresenceProps) {
  const [presentUsers, setPresentUsers] = useState<PresenceUser[]>([]);

  // Stable ref for user data — prevents channel recreation on every prop change
  const userDataRef = useRef({ currentUsername, currentDisplayName, currentAvatarUrl });
  useEffect(() => {
    userDataRef.current = { currentUsername, currentDisplayName, currentAvatarUrl };
  }, [currentUsername, currentDisplayName, currentAvatarUrl]);

  const setupPresence = useCallback(() => {
    const supabase = createClient();
    const presenceChannel = supabase.channel(`party-presence-${partyId}`, {
      config: { presence: { key: currentUserId } },
    });

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState<PresenceUser>();
        const users = Object.values(state).flat();
        setPresentUsers(users);
      })
      .on('presence', { event: 'join' }, ({ newPresences }) => {
        setPresentUsers((prev) => {
          const ids = new Set(prev.map((u) => u.userId));
          const toAdd = (newPresences as unknown[]).filter(isPresenceUser).filter((u) => !ids.has(u.userId));
          return [...prev, ...toAdd];
        });
      })
      .on('presence', { event: 'leave' }, ({ leftPresences }) => {
        const leftIds = new Set(
          (leftPresences as unknown[]).filter(isPresenceUser).map((u) => u.userId)
        );
        setPresentUsers((prev) => prev.filter((u) => !leftIds.has(u.userId)));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            userId: currentUserId,
            username: userDataRef.current.currentUsername,
            displayName: userDataRef.current.currentDisplayName,
            avatarUrl: userDataRef.current.currentAvatarUrl,
            joinedAt: new Date().toISOString(),
          });
        }
      });

    return presenceChannel;
  }, [partyId, currentUserId]); // Only stable deps

  useEffect(() => {
    const presenceChannel = setupPresence();
    return () => {
      presenceChannel.unsubscribe();
    };
  }, [setupPresence]);

  return (
    <GlassPanel className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <Users className="h-4 w-4 text-white/40" />
        <span className="text-sm font-medium text-white/70">
          {presentUsers.length} watching
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {presentUsers.slice(0, 12).map((user) => (
          <div key={user.userId} title={user.displayName}>
            <Avatar
              src={user.avatarUrl}
              fallback={user.displayName}
              size="sm"
              ring={user.userId === currentUserId ? 'purple' : undefined}
              online
            />
          </div>
        ))}
        {presentUsers.length > 12 && (
          <div className="h-8 w-8 rounded-full glass flex items-center justify-center text-xs text-white/50">
            +{presentUsers.length - 12}
          </div>
        )}
      </div>
    </GlassPanel>
  );
}
