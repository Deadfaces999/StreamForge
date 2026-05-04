'use client';

import { useLayoutEffect } from 'react';
import { useUIStore } from '@/lib/stores/ui.store';

interface AppShellContentProps {
  /** Page content rendered inside the shell's main area */
  children: React.ReactNode;
}

/**
 * Handles the dynamic left-padding offset for the main content area.
 * On desktop: portal bar (72px) + sidebar (220px expanded / 64px collapsed).
 * On mobile: no left padding (portal bar is at the bottom).
 *
 * Uses a CSS custom property (`--sidebar-offset`) updated via JS so the
 * sidebar animation and content shift stay in sync without double-rendering
 * children or using window.innerWidth in render.
 */
export function AppShellContent({ children }: AppShellContentProps) {
  const { isSidebarCollapsed } = useUIStore();

  useLayoutEffect(() => {
    const offset = 72 + (isSidebarCollapsed ? 64 : 220);
    document.documentElement.style.setProperty('--sidebar-offset', `${offset}px`);
  }, [isSidebarCollapsed]);

  return (
    <main
      className="app-shell-main min-h-screen"
      style={{ paddingTop: 64 }}
    >
      <div className="p-4 sm:p-6 lg:p-8 pb-[144px] lg:pb-12">
        {children}
      </div>
    </main>
  );
}
