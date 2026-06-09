import { describe, expect, it } from "vitest";
import { firstLesson } from "../data/lessons";
import {
  advanceAfterCorrectCheck,
  createInitialLessonState,
  isLessonComplete,
  retryCurrentWord,
  rewardLulu,
  selectWordForTeaching,
  setRecordingResult
} from "./lessonFlow";
import { getPracticePresentation } from "./practicePresentation";
import { initialLuluState } from "./types";

describe("lesson flow", () => {
  it("allows any tapped card to become teachable without a redirect", () => {
    const initial = createInitialLessonState(firstLesson.id);
    const state = selectWordForTeaching(initial, "grape");

    expect(state.selectedWordId).toBe("grape");
    expect(state.gentleHint).toBeNull();
  });

  it("stores the recognized transcript even when it is not the lesson answer", () => {
    const initial = createInitialLessonState(firstLesson.id);
    const state = setRecordingResult(initial, " banana ", "file:///recording.wav");

    expect(state.transcript).toBe("banana");
    expect(state.recordingUri).toBe("file:///recording.wav");
  });

  it("keeps the recording when speech-to-text returns no transcript", () => {
    const initial = createInitialLessonState(firstLesson.id);
    const state = setRecordingResult(initial, "   ", "file:///quiet.wav");

    expect(state.transcript).toBe("");
    expect(state.recordingUri).toBe("file:///quiet.wav");
  });

  it("resets the same word when recording is retried", () => {
    const initial = createInitialLessonState(firstLesson.id);
    const withResult = setRecordingResult(initial, "", "file:///quiet.wav");
    const retried = retryCurrentWord(withResult);

    expect(retried.currentWordIndex).toBe(0);
    expect(retried.transcript).toBe("");
    expect(retried.recordingUri).toBeNull();
  });

  it("completes after the third correct Lulu check", () => {
    let state = createInitialLessonState(firstLesson.id);

    state = advanceAfterCorrectCheck(state, firstLesson);
    state = advanceAfterCorrectCheck(state, firstLesson);
    expect(isLessonComplete(state, firstLesson)).toBe(false);

    state = advanceAfterCorrectCheck(state, firstLesson);
    expect(isLessonComplete(state, firstLesson)).toBe(true);
  });

  it("adds experience and grows Lulu's leaf first", () => {
    const state = rewardLulu(initialLuluState, firstLesson.rewardExperience);

    expect(state.experience).toBe(10);
    expect(state.lessonsCompleted).toBe(1);
    expect(state.leafStage).toBe(1);
  });

  it("shows the child's transcript in practice instead of the fixed answer", () => {
    const presentation = getPracticePresentation(" banana ", "file:///recording.wav");

    expect(presentation.displayText).toBe("banana");
    expect(presentation.idleCaption).toBe("");
    expect(presentation.canReplay).toBe(true);
  });

  it("still lets Lulu replay the recording when transcription is empty", () => {
    const presentation = getPracticePresentation("", "file:///quiet.wav");

    expect(presentation.displayText).toBe("...");
    expect(presentation.idleCaption).toBe("ことばにはできなかったけど、ルルがこえをまねするよ");
    expect(presentation.canReplay).toBe(true);
  });
});
