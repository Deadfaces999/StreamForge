import { ChannelCard } from '@/components/cards/ChannelCard';
import { GlassPanel } from '@/components/ui';
import { Search } from 'lucide-react';
import type { ChannelFull } from '@/types/database';

interface SearchResultsProps {
  query: string;
  results: ChannelFull[];
}

export function SearchResults({ query, results }: SearchResultsProps) {
  if (results.length === 0) {
    return (
      <GlassPanel className="p-12 text-center">
        <Search className="h-12 w-12 text-white/20 mx-auto mb-4" />
        <p className="text-white/60 font-medium">No results for &ldquo;{query}&rdquo;</p>
        <p className="text-white/30 text-sm mt-1">
          Try different keywords or browse categories
        </p>
      </GlassPanel>
    );
  }

  return (
    <div>
      <p className="text-sm text-white/40 mb-4">
        {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {results.map((channel) => (
          <ChannelCard key={channel.id} channel={channel} size="sm" />
        ))}
      </div>
    </div>
  );
}
