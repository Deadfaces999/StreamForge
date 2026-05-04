import { PortalBar } from '@/components/portal-bar';
import { AppHeader } from '@/components/shell/AppHeader';
import { AppSidebar } from '@/components/shell/AppSidebar';
import { MobileNav } from '@/components/shell/MobileNav';
import { AppShellContent } from '@/components/shell/AppShellContent';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Portal Bar — fixed left (desktop) / bottom (mobile) */}
      <PortalBar />

      {/* Header — fixed top, offset right of portal bar on desktop */}
      <AppHeader />

      {/* Sidebar — fixed left after portal bar (desktop) / slide-in drawer (mobile) */}
      <AppSidebar />

      {/* Mobile tab nav — sits above the portal bar on mobile */}
      <MobileNav />

      {/* Main content area — dynamically offsets for sidebar via CSS custom property */}
      <AppShellContent>{children}</AppShellContent>
    </>
  );
}
