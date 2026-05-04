'use client';

import { motion } from 'framer-motion';
import { Home, Compass, Tv, Ticket } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { Z_INDEX } from '@/lib/tokens';

const MOBILE_NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/channels', label: 'Channels', icon: Tv },
  { href: '/events', label: 'Events', icon: Ticket },
] as const;

export function MobileNav() {
  const pathname = usePathname();

  return (
    <motion.nav
      aria-label="Mobile navigation"
      className="fixed left-0 right-0 lg:hidden glass-dark border-t border-white/5"
      // Sits above the Portal Bar (72px) at the bottom
      style={{ bottom: 72, zIndex: Z_INDEX.mobileNav }}
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
    >
      <div className="flex items-center justify-around h-14 px-2">
        {MOBILE_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-colors',
                isActive ? 'text-electric-purple' : 'text-white/40 hover:text-white/70'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
