import { create } from 'zustand';

interface UIState {
  loading: boolean;
  sidebarCollapsed: boolean;
  theme: 'dark' | 'light';
  setLoading: (loading: boolean) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  loading: false,
  sidebarCollapsed: false,
  theme: 'dark',

  setLoading: (loading: boolean) => set({ loading }),

  toggleSidebar: () => set((state) => ({
    sidebarCollapsed: !state.sidebarCollapsed
  })),

  setSidebarCollapsed: (collapsed: boolean) => set({ sidebarCollapsed: collapsed }),

  setTheme: (theme: 'dark' | 'light') => set({ theme }),

  toggleTheme: () => set((state) => ({
    theme: state.theme === 'dark' ? 'light' : 'dark'
  })),
}));
