'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, X, Menu } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserMenu } from '@/components/auth/UserMenu';
import { cn } from '@/lib/cn';
import { Z_INDEX } from '@/lib/tokens';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useUIStore } from '@/lib/stores/ui.store';

export function AppHeader() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { isSearchOpen, setSearchOpen, toggleSidebar } = useUIStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  // Detect scroll for header blur intensification
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ⌘K / Ctrl+K shortcut to open search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setSearchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <motion.header
      className={cn(
        'fixed top-0 right-0 flex items-center gap-3 px-4 transition-all duration-300',
        // Offset left for portal bar on desktop
        'left-0 lg:left-[72px]',
        isScrolled ? 'glass-dark border-b border-white/10' : 'bg-transparent'
      )}
      style={{ height: 64, zIndex: Z_INDEX.header }}
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.1 }}
    >
      {/* Mobile menu toggle */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden h-9 w-9 flex items-center justify-center rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors"
        aria-label="Toggle navigation"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Logo — visible on mobile (desktop logo is in portal bar) */}
      <Link href="/" className="lg:hidden flex items-center gap-2 mr-2">
        <span className="text-lg font-bold text-gradient">SF</span>
      </Link>

      {/* Search bar — expands on focus */}
      <div className="flex-1 max-w-xl">
        <AnimatePresence mode="wait">
          {isSearchOpen ? (
            <motion.form
              key="search-open"
              onSubmit={handleSearch}
              className="flex items-center gap-2"
              initial={{ opacity: 0, width: '40px' }}
              animate={{ opacity: 1, width: '100%' }}
              exit={{ opacity: 0, width: '40px' }}
              transition={{ duration: 0.2 }}
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search channels, creators, clips..."
                  className={cn(
                    'w-full h-10 pl-9 pr-4 rounded-xl text-sm text-white placeholder:text-white/30',
                    'bg-white/8 border border-white/15 focus:border-electric-purple/50',
                    'focus:outline-none focus:ring-2 focus:ring-electric-purple/30',
                    'transition-all duration-200'
                  )}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                className="h-9 w-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white hover:bg-white/5 transition-colors shrink-0"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.form>
          ) : (
            <motion.button
              key="search-closed"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 h-10 px-3 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:block">Search...</span>
              <kbd className="hidden sm:block text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/30 font-mono">
                ⌘K
              </kbd>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 ml-auto">
        {isAuthenticated ? (
          <>
            {/* Notifications */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative h-9 w-9 flex items-center justify-center rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {/* Unread dot */}
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-electric-purple" />
            </motion.button>

            {/* User menu */}
            <UserMenu />
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center h-8 px-4 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center h-8 px-4 text-sm font-medium bg-electric-purple text-white rounded-lg hover:bg-[#6a3de8] transition-colors shadow-[0_0_20px_rgba(123,77,255,0.4)]"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </motion.header>
  );
}
