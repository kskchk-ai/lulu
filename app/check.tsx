import { useRouter } from "expo-router";
import * as Speech from "expo-speech";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { getLessonById, getWordAtIndex } from "../src/features/lesson/data/lessons";
import { useAppStore } from "../src/features/lesson/state/useAppStore";
import { LessonExitButton } from "../src/shared/storybook/LessonExitButton";
import { ScreenFrame } from "../src/shared/storybook/ScreenFrame";
import { StoryButton } from "../src/shared/storybook/StoryButton";
import { colors } from "../src/shared/storybook/theme";

export default function CheckRoute() {
  const router = useRouter();
  const lessonState = useAppStore((state) => state.lesson);
  const retryWord = useAppStore((state) => state.retryWord);
  const completeCurrentWord = useAppStore((state) => state.completeCurrentWord);
  const grantLessonReward = useAppStore((state) => state.grantLessonReward);
  const lesson = getLessonById(lessonState.lessonId);
  const currentWord = getWordAtIndex(lesson, lessonState.currentWordIndex);
  const [isSamplePlaying, setIsSamplePlaying] = useState(false);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  const playSample = () => {
    Speech.stop();
    setIsSamplePlaying(true);

    const finish = () => setIsSamplePlaying(false);

    Speech.speak(currentWord.english, {
      language: "en-US",
      pitch: 1.08,
      rate: 0.82,
      onDone: finish,
      onStopped: finish,
      onError: finish
    });
  };

  const retryRecording = () => {
    Speech.stop();
    retryWord();
    router.replace("/recording");
  };

  const handleCorrect = () => {
    Speech.stop();
    const completed = completeCurrentWord();
    if (completed) {
      grantLessonReward();
      router.replace("/lesson-reward");
      return;
    }

    router.replace("/question-and-teach");
  };

  return (
    <ScreenFrame background="luluMeadow">
      <View style={styles.container}>
        <LessonExitButton />
        <View style={styles.scene}>
          <Text style={styles.word}>{currentWord.english}</Text>
          <StoryButton
            disabled={isSamplePlaying}
            label={isSamplePlaying ? "さいせいちゅう" : "みほんをきく"}
            onPress={playSample}
            tone="blue"
          />
        </View>
        <View style={styles.choices}>
          <StoryButton label="⭕ ばっちり！" onPress={handleCorrect} tone="green" />
          <StoryButton label="△ もうすこし！" onPress={retryRecording} tone="soft" />
          <StoryButton
            label="💡 もういちどおしえる！"
            onPress={retryRecording}
            tone="blue"
          />
        </View>
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    gap: 14
  },
  scene: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  word: {
    color: colors.lavenderDeep,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 0
  },
  choices: {
    gap: 10
  }
});
