import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { firstLesson, getLessonById } from "../data/lessons";
import {
  advanceAfterCorrectCheck,
  createInitialLessonState,
  retryCurrentWord,
  rewardLulu,
  selectWordForTeaching,
  setRecordingResult
} from "../model/lessonFlow";
import { LessonRuntimeState, LuluState, initialLuluState } from "../model/types";

type AppState = {
  hasHydrated: boolean;
  hasSeenStory: boolean;
  lesson: LessonRuntimeState;
  lulu: LuluState;
  setHasHydrated: (hasHydrated: boolean) => void;
  markStorySeen: () => void;
  startLesson: () => void;
  selectWord: (wordId: string) => void;
  saveRecordingResult: (transcript: string, recordingUri: string | null) => void;
  retryWord: () => void;
  completeCurrentWord: () => boolean;
  grantLessonReward: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      hasSeenStory: false,
      lesson: createInitialLessonState(firstLesson.id),
      lulu: initialLuluState,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      markStorySeen: () => set({ hasSeenStory: true }),
      startLesson: () => set({ lesson: createInitialLessonState(firstLesson.id) }),
      selectWord: (wordId) => {
        set((state) => ({
          lesson: selectWordForTeaching(state.lesson, wordId)
        }));
      },
      saveRecordingResult: (transcript, recordingUri) =>
        set((state) => ({
          lesson: setRecordingResult(state.lesson, transcript, recordingUri)
        })),
      retryWord: () =>
        set((state) => ({
          lesson: retryCurrentWord(state.lesson)
        })),
      completeCurrentWord: () => {
        const lesson = getLessonById(get().lesson.lessonId);
        let completed = false;

        set((state) => {
          const nextLesson = advanceAfterCorrectCheck(state.lesson, lesson);
          completed = nextLesson.currentWordIndex >= lesson.words.length;

          return { lesson: nextLesson };
        });

        return completed;
      },
      grantLessonReward: () => {
        const lesson = getLessonById(get().lesson.lessonId);

        set((state) => ({
          lesson: {
            ...state.lesson,
            lastCompletedReward: lesson.rewardExperience
          },
          lulu: rewardLulu(state.lulu, lesson.rewardExperience)
        }));
      }
    }),
    {
      name: "sayback-kids-lulu-v1",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasSeenStory: state.hasSeenStory,
        lulu: state.lulu
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
