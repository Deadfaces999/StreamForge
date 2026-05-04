'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Users, Play } from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { LiveIndicator } from './LiveIndicator';
import { cn } from '@/lib/cn';
import { slideInUp } from '@/lib/motion-variants';
import { formatCount } from '@/lib/format';
import type { ChannelFull } from '@/types/database';

interface HeroSectionProps {
  featuredChannel?: ChannelFull | null;
  className?: string;
}

const PARTICLES = [
  { w: 200, h: 200, left: 10, top: 20, color: '#7B4DFF', dur: 4, delay: 0 },
  { w: 150, h: 150, left: 60, top: 10, color: '#00D4FF', dur: 5, delay: 0.5 },
  { w: 180, h: 180, left: 80, top: 60, color: '#FF3AF2', dur: 6, delay: 1 },
  { w: 120, h: 120, left: 30, top: 70, color: '#7B4DFF', dur: 7, delay: 1.5 },
  { w: 160, h: 160, left: 50, top: 40, color: '#00D4FF', dur: 5, delay: 2 },
  { w: 140, h: 140, left: 70, top: 80, color: '#FF3AF2', dur: 4, delay: 2.5 },
];

export function HeroSection({ featuredChannel, className }: HeroSectionProps) {
  const hasBanner = !!featuredChannel?.banner_url;

  return (
    <div
      className={cn('relative w-full overflow-hidden rounded-2xl', className)}
      style={{ minHeight: 360 }}
    >
      {/* Background */}
      {hasBanner ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={featuredChannel.banner_url!}
          alt={featuredChannel.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, #1a0a2e 0%, #0F0F14 40%, #1E1E2E 70%, #0a0a14 100%)',
          }}
        />
      )}

      {/* Cosmic overlay particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {PARTICLES.map((p, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: p.w,
              height: p.h,
              left: `${p.left}%`,
              top: `${p.top}%`,
              background: p.color,
              opacity: 0.04,
              filter: 'blur(60px)',
            }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.04, 0.08, 0.04] }}
            transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
          />
        ))}
      </div>

      {/* Dark gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-midnight/80 via-transparent to-transparent" />

      {/* Content */}
      <div
        className="relative z-10 flex flex-col justify-end h-full p-6 lg:p-10"
        style={{ minHeight: 360 }}
      >
        <motion.div
          variants={slideInUp}
          initial="hidden"
          animate="visible"
          className="max-w-2xl space-y-4"
        >
          {featuredChannel ? (
            <>
              {/* Live indicator */}
              {featuredChannel.is_live && (
                <LiveIndicator viewerCount={featuredChannel.live_viewer_count} />
              )}

              {/* Category badge */}
              <Badge variant="default" size="md" className="capitalize">
                {featuredChannel.category}
              </Badge>

              {/* Channel name */}
              <h1 className="text-4xl lg:text-6xl font-black text-white leading-tight">
                {featuredChannel.name}
              </h1>

              {/* Tagline */}
              {featuredChannel.tagline && (
                <p className="text-lg text-white/70 max-w-xl">{featuredChannel.tagline}</p>
              )}

              {/* Stats */}
              <div className="flex items-center gap-4 text-sm text-white/50">
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  {formatCount(featuredChannel.subscriber_count)} subscribers
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <Link href={`/channels/${featuredChannel.slug}`}>
                  <Button
                    variant="glow-blue"
                    size="lg"
                    leftIcon={<Play className="h-4 w-4" />}
                  >
                    Watch Now
                  </Button>
                </Link>
                <Link href={`/channels/${featuredChannel.slug}`}>
                  <Button variant="secondary" size="lg">
                    Follow
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            /* Brand hero fallback */
            <>
              <Badge variant="new" size="md">New Platform</Badge>
              <h1 className="text-5xl lg:text-7xl font-black text-gradient leading-tight">
                StreamForge
              </h1>
              <p className="text-xl text-white/60 font-light">
                Watch • Join • Forge
              </p>
              <p className="text-white/40 max-w-lg">
                A premium cinematic entertainment universe. Discover creator channels,
                join watch parties, and attend exclusive VIP events.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <Link href="/explore">
                  <Button variant="glow" size="lg" leftIcon={<Play className="h-4 w-4" />}>
                    Explore Now
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button variant="secondary" size="lg">
                    Join Free
                  </Button>
                </Link>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
