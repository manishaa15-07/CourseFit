import { create } from 'zustand';

import {
  DEFAULT_EXPLORE_FILTERS,
  ExploreFilters,
} from '@/logic/filter';
import { StudentProfile } from '@/schemas/profile';

interface AppState {
  profile: StudentProfile | null;
  filters: ExploreFilters;
  setProfile: (profile: StudentProfile) => void;
  setSearchQuery: (searchQuery: string) => void;
  setCountryFilter: (country: ExploreFilters['country']) => void;
  setSubjectFilter: (subject: ExploreFilters['subject']) => void;
  toggleWithinBudget: () => void;
  clearFilters: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  profile: null,
  filters: DEFAULT_EXPLORE_FILTERS,
  setProfile: (profile) =>
    set({
      profile,
      filters: DEFAULT_EXPLORE_FILTERS,
    }),
  setSearchQuery: (searchQuery) =>
    set((state) => ({
      filters: { ...state.filters, searchQuery },
    })),
  setCountryFilter: (country) =>
    set((state) => ({
      filters: { ...state.filters, country },
    })),
  setSubjectFilter: (subject) =>
    set((state) => ({
      filters: { ...state.filters, subject },
    })),
  toggleWithinBudget: () =>
    set((state) => ({
      filters: {
        ...state.filters,
        withinBudgetOnly: !state.filters.withinBudgetOnly,
      },
    })),
  clearFilters: () =>
    set({
      filters: DEFAULT_EXPLORE_FILTERS,
    }),
}));
