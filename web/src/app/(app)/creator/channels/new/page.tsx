import { requireCreator } from '@/lib/auth/helpers';
import { PageTransition } from '@/components/shell/PageTransition';
import { CreatorNav } from '@/components/creator';
import { ChannelForm } from '@/components/creator/ChannelForm';
import { createChannel } from '@/lib/services';
import type { ChannelCategory } from '@/types/database';

interface CreateChannelData {
  name: string;
  slug: string;
  description?: string;
  tagline?: string;
  category: ChannelCategory;
  tags: string[];
  monthly_price_cents?: number;
}

async function handleCreateChannel(
  data: CreateChannelData
): Promise<{ success: boolean; error?: string }> {
  'use server';
  const profile = await requireCreator();
  const result = await createChannel(profile.id, {
    name: data.name,
    slug: data.slug,
    description: data.description,
    tagline: data.tagline,
    category: data.category,
    tags: data.tags,
    monthly_price_cents: data.monthly_price_cents,
  });
  if (result.error) return { success: false, error: result.error };
  return { success: true };
}

export default async function NewChannelPage() {
  await requireCreator();

  return (
    <PageTransition>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold text-white">Create Channel</h1>
          <p className="text-white/40 mt-1">Launch your TV-style creator channel</p>
        </div>
        <CreatorNav />
        <ChannelForm onSubmit={handleCreateChannel} submitLabel="Create Channel" />
      </div>
    </PageTransition>
  );
}
