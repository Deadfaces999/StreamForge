import { Suspense } from 'react';
import { PageTransition } from '@/components/shell/PageTransition';
import { SectionHeader } from '@/components/dashboard';
import { CategoryPills, SearchResults } from '@/components/explore';
import { ChannelCard } from '@/components/cards';
import { Spinner } from '@/components/ui';
import { getFeaturedChannels, getChannelsByCategory, searchChannels } from '@/lib/services';
import type { ChannelCategory } from '@/types/database';

const VALID_CATEGORIES: ChannelCategory[] = [
  'film',
  'tv',
  'anime',
  'documentary',
  'gaming',
  'sports',
  'music',
  'comedy',
  'news',
  'education',
  'lifestyle',
  'other',
];

interface ExplorePageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

async function ExploreContent({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? '';
  const category = params.category ?? '';

  let channels;

  if (query) {
    const result = await searchChannels(query, 24);
    channels = result.data;
  } else if (category && VALID_CATEGORIES.includes(category as ChannelCategory)) {
    const result = await getChannelsByCategory(category, 24);
    channels = result.data;
  } else {
    const result = await getFeaturedChannels(24);
    channels = result.data;
  }

  const categoryLabel = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : 'All';

  return (
    <div className="space-y-6">
      {/* Category pills */}
      <CategoryPills selected={category || 'all'} />

      {/* Search results or grid */}
      {query ? (
        <SearchResults query={query} results={channels} />
      ) : (
        <div>
          <SectionHeader
            title={`${categoryLabel} Channels`}
            subtitle={`${channels.length} channel${channels.length !== 1 ? 's' : ''} found`}
          />
          {channels.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {channels.map((channel) => (
                <ChannelCard key={channel.id} channel={channel} size="sm" />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🔭</p>
              <p className="text-white/60">No channels in this category yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Explore</h1>
          <p className="text-white/40 mt-1">Discover channels, creators, and content</p>
        </div>
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-20">
              <Spinner size="lg" color="purple" />
            </div>
          }
        >
          <ExploreContent searchParams={searchParams} />
        </Suspense>
      </div>
    </PageTransition>
  );
}
