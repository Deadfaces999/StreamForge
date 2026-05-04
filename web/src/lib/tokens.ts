export const COLORS = {
  electricPurple: '#7B4DFF',
  neonBlue: '#00D4FF',
  plasmaPink: '#FF3AF2',
  midnightBlack: '#0F0F14',
  deepSpace: '#1a0a2e',
  cosmicGray: '#1E1E2E',
  surfaceGlass: 'rgba(255,255,255,0.05)',
  borderGlass: 'rgba(255,255,255,0.10)',
} as const;

export const PORTAL_COLORS = {
  streaming: '#00D4FF',
  network: '#7B4DFF',
  channel: '#FF3AF2',
  community: '#00FFB3',
} as const;

export const SHADOWS = {
  glowPurple: '0 0 20px rgba(123,77,255,0.5), 0 0 40px rgba(123,77,255,0.2)',
  glowBlue:   '0 0 20px rgba(0,212,255,0.5), 0 0 40px rgba(0,212,255,0.2)',
  glowPink:   '0 0 20px rgba(255,58,242,0.5), 0 0 40px rgba(255,58,242,0.2)',
  glowTeal:   '0 0 20px rgba(0,255,179,0.5), 0 0 40px rgba(0,255,179,0.2)',
  float:      '0 8px 32px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.2)',
} as const;

export const Z_INDEX = {
  base: 0,
  card: 10,
  sidebar: 40,
  mobileNav: 35,
  header: 50,
  portalBar: 60,
  modal: 70,
  portalTransition: 80,
  toast: 90,
} as const;

export const LAYOUT = {
  portalBarWidth: 72,
  sidebarWidthExpanded: 220,
  sidebarWidthCollapsed: 64,
  headerHeight: 64,
  mobileNavHeight: 56,
  mobilePortalBarHeight: 72,
} as const;

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export const PORTAL_TYPE_ICONS = {
  streaming: 'Play',
  network: 'Network',
  channel: 'Tv',
  community: 'Users',
} as const;

export const CREATOR_PRICING = {
  channelMonthlyUsd: 100,
  networkMonthlyUsd: 500,
  vipTicketPlatformFeeUsd: 5,
  channelMonthlyCents: 10000,
  networkMonthlyCents: 50000,
  vipTicketPlatformFeeCents: 500,
} as const;
