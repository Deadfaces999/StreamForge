'use client';

import { useState, useEffect, useCallback } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { CreatorNav } from '@/components/creator';
import { ClipsManager } from '@/components/creator/ClipsManager';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { Spinner } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/lib/stores/auth.store';
import type { Clip } from '@/types/database';

function ClipsPageContent() {
  const { user, profile } = useAuthStore();
  const [clips, setClips] = useState<Clip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClips = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from('clips')
        .select('*')
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });
      if (data) setClips(data as Clip[]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchClips();
  }, [fetchClips]);

  // Role check — redirect non-creators
  if (profile && profile.role !== 'creator' && profile.role !== 'admin') {
    return (
      <div className="text-center py-20">
        <p className="text-white/60">Creator access required</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Clips Manager</h1>
        <p className="text-white/40 mt-1">{clips.length} clip{clips.length !== 1 ? 's' : ''}</p>
      </div>
      <CreatorNav />
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" color="purple" />
        </div>
      ) : (
        <ClipsManager clips={clips} onRefresh={fetchClips} />
      )}
    </div>
  );
}

export default function CreatorClipsPage() {
  return (
    <AuthGuard redirectTo="/auth/login">
      <PageTransition>
        <ClipsPageContent />
      </PageTransition>
    </AuthGuard>
  );
}
