'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Settings, LayoutDashboard, User, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { Avatar, Badge } from '@/components/ui';
import { useAuthStore } from '@/lib/stores/auth.store';
import { scaleIn } from '@/lib/motion-variants';
import { cn } from '@/lib/cn';

export function UserMenu() {
  const { profile, isAuthenticated } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isAuthenticated || !profile) return null;

  const menuItems = [
    { icon: User, label: 'Profile', href: `/u/${profile.username}` },
    ...(profile.role === 'creator' || profile.role === 'admin'
      ? [{ icon: LayoutDashboard, label: 'Creator Dashboard', href: '/creator/dashboard' }]
      : []),
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-colors"
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <Avatar
          src={profile.avatar_url}
          fallback={profile.display_name}
          size="sm"
          ring={profile.role === 'creator' ? 'pink' : 'purple'}
          online
        />
        <div className="hidden md:block text-left">
          <p className="text-sm font-medium text-white leading-none">{profile.display_name}</p>
          <p className="text-xs text-white/40 leading-none mt-0.5">@{profile.username}</p>
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-white/40 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="absolute right-0 top-full mt-2 w-56 glass-strong rounded-2xl overflow-hidden z-50 shadow-float"
            style={{ transformOrigin: 'top right' }}
          >
            {/* Profile header */}
            <div className="px-4 py-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Avatar
                  src={profile.avatar_url}
                  fallback={profile.display_name}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{profile.display_name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge
                      variant={
                        profile.role === 'creator'
                          ? 'creator'
                          : profile.role === 'admin'
                            ? 'vip'
                            : 'default'
                      }
                      size="sm"
                    >
                      {profile.role}
                    </Badge>
                    {profile.is_verified && (
                      <Badge variant="premium" size="sm">
                        Verified
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Menu items */}
            <div className="py-1" role="none">
              {menuItems.map(({ icon: Icon, label, href }) => (
                <Link
                  key={href}
                  href={href}
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </Link>
              ))}
            </div>

            {/* Sign out */}
            <div className="border-t border-white/10 py-1" role="none">
              <button
                type="button"
                role="menuitem"
                onClick={async () => {
                  const { createClient: createBrowserSupabaseClient } = await import('@/lib/supabase/client');
                  const supabase = createBrowserSupabaseClient();
                  await supabase.auth.signOut();
                  setIsOpen(false);
                  window.location.href = '/';
                }}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
