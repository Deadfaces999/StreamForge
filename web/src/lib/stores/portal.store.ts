import { create } from 'zustand';
import type { Portal } from '@/types/database';

interface TransitionOrigin {
  x: number;
  y: number;
}

interface PortalState {
  portals: Portal[];
  activePortal: Portal | null;
  isTransitioning: boolean;
  transitionOrigin: TransitionOrigin | null;
  isAddModalOpen: boolean;
  setPortals: (portals: Portal[]) => void;
  setActivePortal: (portal: Portal | null) => void;
  setTransitioning: (value: boolean) => void;
  setTransitionOrigin: (origin: TransitionOrigin | null) => void;
  setAddModalOpen: (open: boolean) => void;
  reorderPortals: (fromIndex: number, toIndex: number) => void;
}

export const usePortalStore = create<PortalState>()((set) => ({
  portals: [],
  activePortal: null,
  isTransitioning: false,
  transitionOrigin: null,
  isAddModalOpen: false,
  setPortals: (portals) => set({ portals }),
  setActivePortal: (activePortal) => set({ activePortal }),
  setTransitioning: (isTransitioning) => set({ isTransitioning }),
  setTransitionOrigin: (transitionOrigin) => set({ transitionOrigin }),
  setAddModalOpen: (isAddModalOpen) => set({ isAddModalOpen }),
  reorderPortals: (fromIndex, toIndex) =>
    set((state) => {
      const portals = [...state.portals];
      const [moved] = portals.splice(fromIndex, 1);
      portals.splice(toIndex, 0, moved);
      return {
        portals: portals.map((p, i) => ({ ...p, position: i })),
      };
    }),
}));
