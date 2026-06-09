import { useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useLuluAudioPlayback } from "../src/features/audio/useLuluAudioPlayback";
import { getPracticePresentation } from "../src/features/lesson/model/practicePresentation";
import { useAppStore } from "../src/features/lesson/state/useAppStore";
import { LuluSpeakingSprite } from "../src/features/lulu/components/LuluSpeakingSprite";
import { LessonExitButton } from "../src/shared/storybook/LessonExitButton";
import { ScreenFrame } from "../src/shared/storybook/ScreenFrame";
import { SpeechBubble } from "../src/shared/storybook/SpeechBubble";
import { StoryButton } from "../src/shared/storybook/StoryButton";
import { colors, storyText } from "../src/shared/storybook/theme";

export default function PracticeRoute() {
  const router = useRouter();
  const lessonState = useAppStore((state) => state.lesson);
  const retryWord = useAppStore((state) => state.retryWord);
  const { displayText, idleCaption, canReplay } = getPracticePresentation(
    lessonState.transcript,
    lessonState.recordingUri
  );
  const { isPlaying, playCount, playbackError, playLuluReplay, stopPlayback } = useLuluAudioPlayback(
    lessonState.recordingUri
  );

  useEffect(() => {
    let cancelled = false;

    if (
      lessonState.transcript.trim().length === 0 &&
      !lessonState.recordingUri &&
      !lessonState.selectedWordId
    ) {
      router.replace("/question-and-teach");
      return () => undefined;
    }

    const timeout = setTimeout(() => {
      void (async () => {
        await playLuluReplay();

        if (cancelled) {
          return;
        }
      })();
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      stopPlayback();
    };
  }, [
    lessonState.recordingUri,
    lessonState.selectedWordId,
    lessonState.transcript,
    playLuluReplay,
    router,
    stopPlayback
  ]);

  const retryRecording = () => {
    stopPlayback();
    retryWord();
    router.replace("/question-and-teach");
  };

  const goNext = () => {
    stopPlayback();
    router.replace("/check");
  };

  return (
    <ScreenFrame background="luluMeadow">
      <View style={styles.container}>
        <LessonExitButton />
        <View style={styles.scene}>
          <View style={styles.dialogueArea}>
            <SpeechBubble>
              <Text style={styles.transcript}>{displayText}</Text>
            </SpeechBubble>
          </View>
          <View style={styles.luluStage}>
            <LuluSpeakingSprite size={176} speaking={isPlaying} />
          </View>
          <View style={styles.practiceControls}>
            <View style={styles.practiceWords}>
              <Text style={[styles.practiceWord, playCount === 1 && styles.practiceWordActive]}>
                {displayText}
              </Text>
            </View>
            <Text style={styles.caption}>
              {playbackError ??
                (isPlaying ? "ルルがこえをまねしているよ" : idleCaption)}
            </Text>
            <StoryButton
              disabled={!canReplay || isPlaying}
              label={isPlaying ? "さいせいちゅう" : "ルル、もういちどいって"}
              onPress={() => void playLuluReplay()}
              tone="blue"
            />
          </View>
        </View>
        <View style={styles.actions}>
          <StoryButton label="やりなおし" onPress={retryRecording} style={styles.actionButton} tone="soft" />
          <StoryButton label="つぎに" onPress={goNext} style={styles.actionButton} />
        </View>
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    gap: 12
  },
  scene: {
    flex: 1,
    alignSelf: "stretch",
    justifyContent: "space-between",
    gap: 8
  },
  dialogueArea: {
    alignItems: "center",
    paddingTop: 8
  },
  luluStage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 250
  },
  practiceControls: {
    alignItems: "center",
    gap: 8
  },
  transcript: {
    color: colors.ink,
    fontSize: storyText.heading,
    fontWeight: "900",
    letterSpacing: 0,
    textAlign: "center"
  },
  practiceWords: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    justifyContent: "center"
  },
  practiceWord: {
    color: colors.pencil,
    fontSize: 21,
    fontWeight: "900",
    letterSpacing: 0
  },
  practiceWordActive: {
    color: colors.coral,
    transform: [{ rotate: "-2deg" }]
  },
  caption: {
    minHeight: 24,
    color: colors.pencil,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0,
    textAlign: "center"
  },
  actions: {
    flexDirection: "row",
    gap: 10
  },
  actionButton: {
    flex: 1
  }
});
