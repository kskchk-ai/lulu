import { Lesson } from "../data/lessons";
import { LessonRuntimeState, LuluState, initialLuluState } from "./types";

export function createInitialLessonState(lessonId: string): LessonRuntimeState {
  return {
    lessonId,
    currentWordIndex: 0,
    selectedWordId: null,
    transcript: "",
    recordingUri: null,
    gentleHint: null,
    lastCompletedReward: 0
  };
}

export function selectWordForTeaching(
  state: LessonRuntimeState,
  selectedWordId: string
): LessonRuntimeState {
  return {
    ...state,
    selectedWordId,
    gentleHint: null
  };
}

export function setRecordingResult(
  state: LessonRuntimeState,
  transcript: string,
  recordingUri: string | null
): LessonRuntimeState {
  return {
    ...state,
    transcript: transcript.trim(),
    recordingUri
  };
}

export function retryCurrentWord(state: LessonRuntimeState): LessonRuntimeState {
  return {
    ...state,
    selectedWordId: null,
    transcript: "",
    recordingUri: null,
    gentleHint: null
  };
}

export function advanceAfterCorrectCheck(
  state: LessonRuntimeState,
  lesson: Lesson
): LessonRuntimeState {
  const nextWordIndex = state.currentWordIndex + 1;

  return {
    ...state,
    currentWordIndex: Math.min(nextWordIndex, lesson.words.length),
    selectedWordId: null,
    transcript: "",
    recordingUri: null,
    gentleHint: null
  };
}

export function isLessonComplete(state: LessonRuntimeState, lesson: Lesson): boolean {
  return state.currentWordIndex >= lesson.words.length;
}

export function rewardLulu(
  lulu: LuluState = initialLuluState,
  rewardExperience: number
): LuluState {
  const experience = lulu.experience + rewardExperience;
  const level = Math.max(1, Math.floor(experience / 30) + 1);

  return {
    level,
    experience,
    lessonsCompleted: lulu.lessonsCompleted + 1,
    leafStage: Math.min(3, lulu.leafStage + 1)
  };
}
