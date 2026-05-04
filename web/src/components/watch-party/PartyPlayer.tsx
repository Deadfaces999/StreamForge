import { ExternalLink } from 'lucide-react';
import { GlassPanel } from '@/components/ui';
import type { WatchPartyWithHost } from '@/types/database';

interface PartyPlayerProps {
  party: WatchPartyWithHost;
}

function getEmbedUrl(url: string): string | null {
  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=0`;

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;

  return null;
}

export function PartyPlayer({ party }: PartyPlayerProps) {
  const embedUrl = getEmbedUrl(party.content_url);

  return (
    <GlassPanel className="overflow-hidden">
      {embedUrl ? (
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          <iframe
            src={embedUrl}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={party.content_title}
          />
        </div>
      ) : (
        <div className="p-6 text-center space-y-3">
          <p className="text-white/60 font-medium">{party.content_title}</p>
          <a
            href={party.content_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-electric-purple hover:text-white transition-colors"
          >
            Open Content <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </GlassPanel>
  );
}
