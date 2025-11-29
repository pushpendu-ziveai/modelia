import { create } from 'zustand';
import { apiClient, Generation } from '../services/api';

interface GenerationState {
  generations: Generation[];
  currentGeneration: Generation | null;
  isLoading: boolean;
  error: string | null;
  fetchGenerations: () => Promise<void>;
  setCurrentGeneration: (generation: Generation | null) => void;
  addGeneration: (generation: Generation) => void;
  clearError: () => void;
}

export const useGenerationStore = create<GenerationState>((set, _get) => ({
  generations: [],
  currentGeneration: null,
  isLoading: false,
  error: null,

  fetchGenerations: async () => {
    set({ isLoading: true, error: null });
    try {
      const generations = await apiClient.getGenerations(5);
      set({ generations, isLoading: false });
    } catch (error) {
      const errorMessage = apiClient.isAxiosError(error)
        ? error.response?.data?.message || 'Failed to fetch generations'
        : 'Failed to fetch generations';
      set({ error: errorMessage, isLoading: false });
    }
  },

  setCurrentGeneration: (generation: Generation | null) => {
    set({ currentGeneration: generation });
  },

  addGeneration: (generation: Generation) => {
    set((state) => ({
      generations: [generation, ...state.generations].slice(0, 5),
      currentGeneration: generation,
    }));
  },

  clearError: () => set({ error: null }),
}));
