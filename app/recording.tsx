import { StyleSheet, Text, View } from "react-native";
import { useSpeechRecording } from "../src/features/audio/useSpeechRecording";
import { getLessonById, getWordAtIndex } from "../src/features/lesson/data/lessons";
import { useAppStore } from "../src/features/lesson/state/useAppStore";
import { LuluCharacter } from "../src/features/lulu/components/LuluCharacter";
import { LessonExitButton } from "../src/shared/storybook/LessonExitButton";
import { ScreenFrame } from "../src/shared/storybook/ScreenFrame";
import { SpeechBubble } from "../src/shared/storybook/SpeechBubble";
import { StoryButton } from "../src/shared/storybook/StoryButton";
import { Waveform } from "../src/shared/storybook/Waveform";
import { colors, storyText } from "../src/shared/storybook/theme";

export default function RecordingRoute() {
  const lessonState = useAppStore((state) => state.lesson);
  const lesson = getLessonById(lessonState.lessonId);
  const currentWord = getWordAtIndex(lesson, lessonState.currentWordIndex);
  const { secondsLeft, isRecording, waveform, errorMessage, restart, stop } = useSpeechRecording();

  return (
    <ScreenFrame background="luluMeadow">
      <View style={styles.container}>
        <LessonExitButton />
        <View style={styles.scene}>
          <SpeechBubble>
            <Text adjustsFontSizeToFit minimumFontScale={0.62} numberOfLines={1} style={styles.question}>
              {currentWord.question}
            </Text>
          </SpeechBubble>
          <LuluCharacter expression="surprise" size={132} variant="listening" />
        </View>
        <View style={styles.recorderPanel}>
          <MicrophoneGlyph active={isRecording} />
          <Waveform values={waveform} />
          <Text style={styles.timer}>{secondsLeft}</Text>
          <Text style={styles.caption}>
            {errorMessage ?? (isRecording ? "ルルがよくきいているよ" : "まっててね")}
          </Text>
        </View>
        <View style={styles.actions}>
          <StoryButton
            disabled={!isRecording}
            label="やりなおす"
            onPress={() => void restart()}
            style={styles.actionButton}
            tone="soft"
          />
          <StoryButton
            disabled={!isRecording}
            label="ここでとめる"
            onPress={() => void stop()}
            style={styles.actionButton}
            tone="blue"
          />
        </View>
      </View>
    </ScreenFrame>
  );
}

function MicrophoneGlyph({ active }: { active: boolean }) {
  return (
    <View style={[styles.micWrap, active && styles.micWrapActive]}>
      <View style={styles.micHead} />
      <View style={styles.micStem} />
      <View style={styles.micBase} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    gap: 8
  },
  scene: {
    alignItems: "center",
    gap: 2
  },
  question: {
    color: colors.ink,
    fontSize: storyText.body,
    fontWeight: "800",
    lineHeight: 28,
    letterSpacing: 0,
    textAlign: "center"
  },
  recorderPanel: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(93, 68, 60, 0.18)",
    backgroundColor: "rgba(255, 244, 220, 0.76)",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 5
  },
  micWrap: {
    width: 76,
    height: 84,
    alignItems: "center",
    justifyContent: "center"
  },
  micWrapActive: {
    transform: [{ rotate: "-2deg" }]
  },
  micHead: {
    width: 48,
    height: 58,
    borderRadius: 24,
    backgroundColor: "#F2A4B8",
    borderWidth: 4,
    borderColor: colors.cream,
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 }
  },
  micStem: {
    width: 10,
    height: 24,
    backgroundColor: colors.lavenderDeep,
    borderRadius: 6,
    marginTop: -2
  },
  micBase: {
    width: 46,
    height: 12,
    borderRadius: 8,
    backgroundColor: colors.lavender,
    marginTop: -2
  },
  timer: {
    color: colors.ink,
    fontSize: 38,
    fontWeight: "900",
    letterSpacing: 0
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
