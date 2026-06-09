export type LuluState = {
  level: number;
  experience: number;
  lessonsCompleted: number;
  leafStage: number;
};

export type LessonRuntimeState = {
  lessonId: string;
  currentWordIndex: number;
  selectedWordId: string | null;
  transcript: string;
  recordingUri: string | null;
  gentleHint: string | null;
  lastCompletedReward: number;
};

export const initialLuluState: LuluState = {
  level: 1,
  experience: 0,
  lessonsCompleted: 0,
  leafStage: 0
};

