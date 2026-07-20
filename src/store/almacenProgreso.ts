import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserProgress, ExerciseResult } from '../tipos';

interface ProgressStore extends UserProgress {
  completeLesson: (lessonId: string, levelNumber: number) => void;
  submitExerciseResult: (result: ExerciseResult) => void;
  resetProgress: () => void;
  checkAndUnlockLevels: () => void;
  updateStreak: () => void;
  incrementStudyTime: (seconds: number) => void;
  setUserName: (name: string) => void;
  setCurrentLevel: (levelNumber: number) => void;
  getLevelScore: (levelNumber: number) => number;
  getLevelStars: (levelNumber: number) => number;
  isLevelUnlocked: (levelNumber: number) => boolean;
}

const INITIAL_STATE: UserProgress = {
  completedLessons: [],
  completedLevels: [],
  unlockedLevels: [1], // El Nivel 1 siempre está desbloqueado
  scoresByLevel: { 1: 0, 2: 0, 3: 0 },
  starsByLevel: { 1: 0, 2: 0, 3: 0 },
  currentLevel: 1,
  streak: 1,
  lastStudyDate: new Date().toISOString().split('T')[0],
  totalStudySeconds: 0,
  exerciseResults: {},
  userName: 'Estudiante de Arquitectura',
};

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      setCurrentLevel: (levelNumber: number) => {
        if (get().isLevelUnlocked(levelNumber)) {
          set({ currentLevel: levelNumber });
        }
      },

      setUserName: (name: string) => {
        set({ userName: name });
      },

      isLevelUnlocked: (levelNumber: number) => {
        if (levelNumber === 1) return true;
        return get().unlockedLevels.includes(levelNumber);
      },

      getLevelScore: (levelNumber: number) => {
        return get().scoresByLevel[levelNumber] || 0;
      },

      getLevelStars: (levelNumber: number) => {
        return get().starsByLevel[levelNumber] || 0;
      },

      completeLesson: (lessonId: string, _levelNumber: number) => {
        const currentLessons = get().completedLessons;
        if (!currentLessons.includes(lessonId)) {
          const updated = [...currentLessons, lessonId];
          set({ completedLessons: updated });
        }
      },

      submitExerciseResult: (result: ExerciseResult) => {
        const { exerciseResults, scoresByLevel, starsByLevel, completedLevels } = get();
        
        // Guardar o actualizar el resultado del ejercicio
        const newResults = {
          ...exerciseResults,
          [result.exerciseId]: result,
        };

        const levelNum = result.levelNumber;
        
        // En esta demo, hay 1 ejercicio principal por nivel.
        // La puntuación del nivel es la puntuación del ejercicio mismo.
        const calculatedScore = result.correct ? Math.max(0, result.score) : 0;

        // Calcular estrellas basadas en el rendimiento (solo si es correcto)
        let calculatedStars = 0;
        if (result.correct) {
          const totalAttempts = result.attempts;
          const hintsUsed = result.hintsUsed;
          
          if (totalAttempts === 1 && hintsUsed === 0) {
            calculatedStars = 3;
          } else if (totalAttempts <= 2 && hintsUsed <= 1) {
            calculatedStars = 2;
          } else {
            calculatedStars = 1;
          }
        }

        const updatedScores = {
          ...scoresByLevel,
          [levelNum]: Math.max(scoresByLevel[levelNum] || 0, calculatedScore),
        };

        const updatedStars = {
          ...starsByLevel,
          [levelNum]: Math.max(starsByLevel[levelNum] || 0, calculatedStars),
        };

        const updatedCompletedLevels = [...completedLevels];
        if (result.correct && !updatedCompletedLevels.includes(levelNum)) {
          updatedCompletedLevels.push(levelNum);
        }

        set({
          exerciseResults: newResults,
          scoresByLevel: updatedScores,
          starsByLevel: updatedStars,
          completedLevels: updatedCompletedLevels,
        });

        // Disparar la comprobación de desbloqueo para los siguientes niveles
        get().checkAndUnlockLevels();
      },

      checkAndUnlockLevels: () => {
        const { scoresByLevel, unlockedLevels } = get();
        const newUnlocked = [...unlockedLevels];
        let hasChanges = false;

        // Comprobar niveles 1 y 2: si la puntuación es >= 70, desbloquear el siguiente
        for (let lvl = 1; lvl <= 2; lvl++) {
          const score = scoresByLevel[lvl] || 0;
          const nextLvl = lvl + 1;
          if (score >= 70 && !newUnlocked.includes(nextLvl)) {
            newUnlocked.push(nextLvl);
            hasChanges = true;
          }
        }

        if (hasChanges) {
          set({ unlockedLevels: newUnlocked });
        }
      },

      updateStreak: () => {
        const today = new Date().toISOString().split('T')[0];
        const lastDate = get().lastStudyDate;

        if (!lastDate) {
          set({ streak: 1, lastStudyDate: today });
          return;
        }

        const last = new Date(lastDate);
        const current = new Date(today);
        const diffDays = Math.round((current.getTime() - last.getTime()) / (1000 * 3600 * 24));

        if (diffDays === 1) {
          set({ streak: get().streak + 1, lastStudyDate: today });
        } else if (diffDays > 1) {
          set({ streak: 1, lastStudyDate: today });
        }
      },

      incrementStudyTime: (seconds: number) => {
        set((state) => ({
          totalStudySeconds: state.totalStudySeconds + seconds,
        }));
      },

      resetProgress: () => {
        set({ ...INITIAL_STATE });
      },
    }),
    {
      name: 'arquilab_user_progress_v2',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
