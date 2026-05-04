'use client';

import { useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/lib/stores/auth.store';
import { usePortalStore } from '@/lib/stores/portal.store';
import type { CreatePortalInput, Portal } from '@/types/database';

export function usePortals() {
  const { user, isAuthenticated } = useAuthStore();
  const { portals, setPortals, reorderPortals } = usePortalStore();

  const fetchPortals = useCallback(async () => {
    if (!user) return;
    const supabase = createClient();
    const { data } = await supabase
      .from('portals')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('position', { ascending: true });
    if (data) setPortals(data as Portal[]);
  }, [user, setPortals]);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchPortals();
    } else {
      setPortals([]);
    }
  }, [isAuthenticated, user, fetchPortals, setPortals]);

  const addPortal = useCallback(
    async (input: CreatePortalInput): Promise<boolean> => {
      if (!user) return false;
      const supabase = createClient();
      const nextPosition = portals.length;
      const { data, error } = await supabase
        .from('portals')
        .insert({ ...input, user_id: user.id, position: input.position ?? nextPosition })
        .select()
        .single();
      if (error || !data) return false;
      setPortals([...portals, data as Portal]);
      return true;
    },
    [user, portals, setPortals]
  );

  const removePortal = useCallback(
    async (portalId: string): Promise<boolean> => {
      if (!user) return false;
      const supabase = createClient();
      const { error } = await supabase
        .from('portals')
        .delete()
        .eq('id', portalId)
        .eq('user_id', user.id);
      if (error) return false;
      setPortals(portals.filter((p) => p.id !== portalId));
      return true;
    },
    [user, portals, setPortals]
  );

  const persistOrder = useCallback(
    async (reorderedPortals: Portal[]) => {
      if (!user) return;
      const supabase = createClient();
      await Promise.all(
        reorderedPortals.map((p, i) =>
          supabase.from('portals').update({ position: i }).eq('id', p.id).eq('user_id', user.id)
        )
      );
    },
    [user]
  );

  const handleReorder = useCallback(
    (fromIndex: number, toIndex: number) => {
      reorderPortals(fromIndex, toIndex);
      // Persist after reorder
      const updated = [...portals];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, moved);
      persistOrder(updated);
    },
    [portals, reorderPortals, persistOrder]
  );

  return {
    portals,
    addPortal,
    removePortal,
    handleReorder,
    persistOrder,
    refetch: fetchPortals,
  };
}
