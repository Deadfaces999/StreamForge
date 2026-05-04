import { notFound, redirect } from 'next/navigation';
import { PageTransition } from '@/components/shell/PageTransition';
import { PartyRoom } from '@/components/watch-party';
import { getWatchPartyById } from '@/lib/services';
import { requireAuth, getProfile } from '@/lib/auth/helpers';

interface WatchPartyPageProps {
  params: Promise<{ id: string }>;
}

export default async function WatchPartyPage({ params }: WatchPartyPageProps) {
  const { id } = await params;

  const user = await requireAuth();
  const [partyResult, profile] = await Promise.all([
    getWatchPartyById(id),
    getProfile(),
  ]);

  if (!partyResult.data) notFound();
  const party = partyResult.data;

  // Private party — only host can access without invite
  if (!party.is_public && party.host_id !== user.id) {
    redirect('/watch-parties');
  }

  // Check max participants (allow host to always join)
  if (
    party.max_participants !== null &&
    party.current_participant_count >= party.max_participants &&
    party.host_id !== user.id
  ) {
    redirect('/watch-parties?error=full');
  }

  if (!profile) redirect('/onboarding');

  return (
    <PageTransition>
      <PartyRoom
        party={party}
        userId={user.id}
        username={profile.username}
        displayName={profile.display_name}
        avatarUrl={profile.avatar_url}
      />
    </PageTransition>
  );
}
