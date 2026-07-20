import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SettingsState {
  soundEnabled: boolean;
  animationsEnabled: boolean;
  autoShowHints: boolean;
  simulationSpeed: number; // 0.5x, 1x, 2x — velocidad de animación del simulador
  toggleSound: () => void;
  toggleAnimations: () => void;
  toggleAutoShowHints: () => void;
  setSimulationSpeed: (speed: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      animationsEnabled: true,
      autoShowHints: true,
      simulationSpeed: 1,

      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleAnimations: () => set((s) => ({ animationsEnabled: !s.animationsEnabled })),
      toggleAutoShowHints: () => set((s) => ({ autoShowHints: !s.autoShowHints })),
      setSimulationSpeed: (speed: number) => set({ simulationSpeed: speed }),
    }),
    {
      name: 'arquilab_settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
