import { create } from 'zustand';

interface UIState {
  isSidebarCollapsed: boolean;
  isDashboardSidebarCollapsed: boolean;
  openDashboardGroups: Record<string, boolean>;
  toggleSidebar: () => void;
  toggleDashboardSidebar: () => void;
  setDashboardGroup: (id: string, value: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarCollapsed: false,
  isDashboardSidebarCollapsed: false,
  openDashboardGroups: {},
  toggleSidebar: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
  toggleDashboardSidebar: () =>
    set((state) => ({
      isDashboardSidebarCollapsed: !state.isDashboardSidebarCollapsed,
    })),
  setDashboardGroup: (id, value) =>
    set((state) => ({
      openDashboardGroups: {
        ...state.openDashboardGroups,
        [id]: value,
      },
    })),
}));