'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Tv, Film, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/cn';

const CREATOR_NAV = [
  { href: '/creator/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/creator/channels', label: 'Channels', icon: Tv },
  { href: '/creator/clips', label: 'Clips', icon: Film },
  { href: '/creator/analytics', label: 'Analytics', icon: TrendingUp },
] as const;

export function CreatorNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 p-1 glass rounded-2xl mb-6" aria-label="Creator navigation">
      {CREATOR_NAV.map(({ href, label, icon: Icon }) => {
        const isActive =
          pathname === href ||
          (href !== '/creator/dashboard' && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-electric-purple/20 text-white shadow-[0_0_10px_rgba(123,77,255,0.2)]'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
