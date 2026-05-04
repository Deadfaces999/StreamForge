'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Compass,
  Tv,
  Network,
  Users,
  Ticket,
  PartyPopper,
  LayoutDashboard,
  TrendingUp,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { Z_INDEX } from '@/lib/tokens';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useUIStore } from '@/lib/stores/ui.store';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  requiresAuth?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/channels', label: 'Channels', icon: Tv },
  { href: '/networks', label: 'Networks', icon: Network },
  { href: '/watch-parties', label: 'Watch Parties', icon: PartyPopper, requiresAuth: true },
  { href: '/events', label: 'VIP Events', icon: Ticket },
  { href: '/community', label: 'Community', icon: Users },
];

const CREATOR_NAV_ITEMS: NavItem[] = [
  { href: '/creator/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/creator/analytics', label: 'Analytics', icon: TrendingUp },
];

interface NavLinkProps {
  item: NavItem;
  isCollapsed: boolean;
  onClick?: () => void;
}

function NavLink({ item, isCollapsed, onClick }: NavLinkProps) {
  const pathname = usePathname();
  const isActive =
    pathname === item.href ||
    (item.href !== '/' && pathname.startsWith(item.href + '/'));
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative',
        isActive
          ? 'bg-electric-purple/15 text-white'
          : 'text-white/50 hover:text-white hover:bg-white/5'
      )}
    >
      {/* Active indicator */}
      {isActive && (
        <motion.div
          layoutId="sidebar-active"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-electric-purple rounded-full"
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}

      <Icon
        className={cn(
          'h-5 w-5 shrink-0 transition-colors',
          isActive ? 'text-electric-purple' : 'text-white/40 group-hover:text-white/70'
        )}
      />

      <AnimatePresence>
        {!isCollapsed && (
          <motion.span
            className="text-sm font-medium truncate"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2 }}
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

export function AppSidebar() {
  const { isAuthenticated, profile } = useAuthStore();
  const { isSidebarOpen, isSidebarCollapsed, setSidebarOpen, setSidebarCollapsed } = useUIStore();
  const pathname = usePathname();

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname, setSidebarOpen]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSidebarOpen) setSidebarOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen, setSidebarOpen]);

  const isCreator = profile?.role === 'creator' || profile?.role === 'admin';
  const sidebarWidth = isSidebarCollapsed ? 64 : 220;

  const sidebarContent = (isMobile: boolean) => (
    <nav className="flex flex-col h-full py-4 px-2">
      {/* Main nav */}
      <div className="space-y-0.5 flex-1">
        <p
          className={cn(
            'text-[10px] font-semibold text-white/20 uppercase tracking-widest px-3 mb-2',
            isSidebarCollapsed && !isMobile && 'opacity-0'
          )}
        >
          Discover
        </p>
        {NAV_ITEMS.filter((item) => !item.requiresAuth || isAuthenticated).map((item) => (
          <NavLink
            key={item.href}
            item={item}
            isCollapsed={isSidebarCollapsed && !isMobile}
            onClick={isMobile ? () => setSidebarOpen(false) : undefined}
          />
        ))}

        {/* Creator section */}
        {isAuthenticated && isCreator && (
          <>
            <div className="my-3 mx-3 h-px bg-white/10" />
            <p
              className={cn(
                'text-[10px] font-semibold text-white/20 uppercase tracking-widest px-3 mb-2',
                isSidebarCollapsed && !isMobile && 'opacity-0'
              )}
            >
              Creator
            </p>
            {CREATOR_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                isCollapsed={isSidebarCollapsed && !isMobile}
                onClick={isMobile ? () => setSidebarOpen(false) : undefined}
              />
            ))}
          </>
        )}
      </div>

      {/* Collapse toggle — desktop only */}
      {!isMobile && (
        <button
          onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors text-xs mt-2"
          aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <motion.div
            animate={{ rotate: isSidebarCollapsed ? 0 : 180 }}
            transition={{ duration: 0.2 }}
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
              />
            </svg>
          </motion.div>
          {!isSidebarCollapsed && <span>Collapse</span>}
        </button>
      )}
    </nav>
  );

  return (
    <>
      {/* ── DESKTOP sidebar ── */}
      <motion.aside
        className="hidden lg:flex flex-col fixed top-[64px] bottom-0 glass-dark border-r border-white/5 overflow-hidden"
        style={{
          left: 72, // portal bar width
          zIndex: Z_INDEX.sidebar,
        }}
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
        initial={{ width: sidebarWidth }}
      >
        {sidebarContent(false)}
      </motion.aside>

      {/* ── MOBILE sidebar overlay ── */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm lg:hidden"
              style={{ zIndex: Z_INDEX.sidebar - 1 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />

            {/* Drawer */}
            <motion.aside
              className="fixed top-0 left-0 bottom-0 w-72 glass-dark border-r border-white/10 lg:hidden flex flex-col"
              style={{ zIndex: Z_INDEX.sidebar }}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {/* Mobile header */}
              <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
                <span className="text-lg font-bold text-gradient">StreamForge</span>
                <button
                  autoFocus
                  onClick={() => setSidebarOpen(false)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {sidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
