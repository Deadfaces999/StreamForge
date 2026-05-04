import { notFound } from 'next/navigation';
import { requireCreator } from '@/lib/auth/helpers';
import { PageTransition } from '@/components/shell/PageTransition';
import { CreatorNav } from '@/components/creator';
import { ChannelForm } from '@/components/creator/ChannelForm';
import { getChannelById, updateChannel } from '@/lib/services';
import type { ChannelCategory } from '@/types/database';

interface EditChannelPageProps {
  params: Promise<{ id: string }>;
}

interface UpdateChannelData {
  name: string;
  slug: string;
  description?: string;
  tagline?: string;
  category: ChannelCategory;
  tags: string[];
  monthly_price_cents?: number;
}

async function handleUpdateChannel(
  channelId: string,
  data: UpdateChannelData
): Promise<{ success: boolean; error?: string }> {
  'use server';
  const profile = await requireCreator();

  // Verify ownership
  const channelResult = await getChannelById(channelId);
  if (!channelResult.data || channelResult.data.owner_id !== profile.id) {
    return { success: false, error: 'Forbidden' };
  }

  const result = await updateChannel(channelId, {
    name: data.name,
    description: data.description,
    tagline: data.tagline,
    category: data.category,
    tags: data.tags,
    monthly_price_cents: data.monthly_price_cents,
  });
  if (result.error) return { success: false, error: result.error };
  return { success: true };
}

export default async function EditChannelPage({ params }: EditChannelPageProps) {
  const { id } = await params;
  const profile = await requireCreator();

  const result = await getChannelById(id);
  if (!result.data || result.data.owner_id !== profile.id) notFound();
  const channel = result.data;

  const updateAction = handleUpdateChannel.bind(null, id);

  return (
    <PageTransition>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold text-white">Edit Channel</h1>
          <p className="text-white/40 mt-1">{channel.name}</p>
        </div>
        <CreatorNav />
        <ChannelForm channel={channel} onSubmit={updateAction} submitLabel="Save Changes" />
      </div>
    </PageTransition>
  );
}
