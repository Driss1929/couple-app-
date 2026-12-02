import { create } from 'zustand';
import type { PartnerUsername } from '../repositories/contracts';

interface UniverseMobileState {
  activeUser: PartnerUsername;
  language: 'en' | 'fr' | 'ar' | 'darija';
  themeMode: 'light' | 'dark';
  thinkingCount: Record<PartnerUsername, number>;
  outboxPendingCount: number;
  switchPartner: () => void;
  setLanguage: (lang: 'en' | 'fr' | 'ar' | 'darija') => void;
  incrementThinking: () => void;
  setOutboxPendingCount: (count: number) => void;
}

export const useUniverseStore = create<UniverseMobileState>((set) => ({
  activeUser: 'idriss',
  language: 'en',
  themeMode: 'light',
  thinkingCount: { idriss: 0, imane: 0 },
  outboxPendingCount: 0,
  switchPartner: () =>
    set((state) => ({ activeUser: state.activeUser === 'idriss' ? 'imane' : 'idriss' })),
  setLanguage: (language) => set({ language }),
  incrementThinking: () =>
    set((state) => ({
      thinkingCount: {
        ...state.thinkingCount,
        [state.activeUser]: state.thinkingCount[state.activeUser] + 1,
      },
    })),
  setOutboxPendingCount: (outboxPendingCount) => set({ outboxPendingCount }),
}));
