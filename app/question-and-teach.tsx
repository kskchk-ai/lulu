import { useRouter } from "expo-router";
import * as Speech from "expo-speech";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  getLessonById,
  getWordAtIndex,
  LessonWord
} from "../src/features/lesson/data/lessons";
import { useAppStore } from "../src/features/lesson/state/useAppStore";
import { LuluCharacter } from "../src/features/lulu/components/LuluCharacter";
import { LessonExitButton } from "../src/shared/storybook/LessonExitButton";
import { ScreenFrame } from "../src/shared/storybook/ScreenFrame";
import { SpeechBubble } from "../src/shared/storybook/SpeechBubble";
import { StoryButton } from "../src/shared/storybook/StoryButton";
import { WordCard } from "../src/shared/storybook/WordCard";
import { colors, storyText } from "../src/shared/storybook/theme";

export default function QuestionAndTeachRoute() {
  const router = useRouter();
  const lessonState = useAppStore((state) => state.lesson);
  const leafStage = useAppStore((state) => state.lulu.leafStage);
  const selectWord = useAppStore((state) => state.selectWord);
  const lesson = getLessonById(lessonState.lessonId);
  const currentWord = getWordAtIndex(lesson, lessonState.currentWordIndex);
  const canTeach = lessonState.selectedWordId !== null;
  const [speakingWordId, setSpeakingWordId] = useState<string | null>(null);
  const speechTokenRef = useRef(0);
  const speechTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSpeechTimeout = () => {
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearSpeechTimeout();
      Speech.stop();
    };
  }, []);

  const handleWordPress = (word: LessonWord) => {
    const speechToken = speechTokenRef.current + 1;
    speechTokenRef.current = speechToken;
    clearSpeechTimeout();
    selectWord(word.id);
    Speech.stop();
    setSpeakingWordId(word.id);

    const finishIfCurrent = () => {
      if (speechTokenRef.current === speechToken) {
        setSpeakingWordId(null);
      }
    };

    Speech.speak(word.english, {
      language: "en-US",
      pitch: 1.12,
      rate: 0.82,
      onDone: finishIfCurrent,
      onStopped: finishIfCurrent,
      onError: finishIfCurrent
    });
    speechTimeoutRef.current = setTimeout(finishIfCurrent, 1400);
  };

  return (
    <ScreenFrame background="luluMeadow">
      <View style={styles.container}>
        <View style={styles.topBar}>
          <LessonExitButton />
        </View>
        <View style={styles.questionScene}>
          <SpeechBubble>
            <Text adjustsFontSizeToFit minimumFontScale={0.62} numberOfLines={1} style={styles.question}>
              {currentWord.question}
            </Text>
          </SpeechBubble>
          <LuluCharacter
            expression="surprise"
            leafStage={leafStage}
            size={124}
            variant="calm"
          />
        </View>
        <View style={styles.cards}>
          {lesson.words.map((word) => (
            <WordCard
              key={word.id}
              onPress={() => handleWordPress(word)}
              active={speakingWordId === word.id}
              word={word}
            />
          ))}
        </View>
        <View style={styles.hintSlot}>
          <Text style={styles.softHint}>カードをタップすると、えいごできこえるよ。</Text>
        </View>
        <StoryButton
          disabled={!canTeach}
          label="おしえる"
          onPress={() => router.push("/recording")}
        />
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  questionScene: {
    alignItems: "center",
    gap: 6
  },
  question: {
    color: colors.ink,
    fontSize: storyText.heading,
    fontWeight: "800",
    lineHeight: 36,
    letterSpacing: 0,
    textAlign: "center"
  },
  cards: {
    flexDirection: "row",
    gap: 10,
    minHeight: 146
  },
  hintSlot: {
    minHeight: 44,
    justifyContent: "center"
  },
  hint: {
    color: colors.lavenderDeep,
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 24,
    letterSpacing: 0,
    textAlign: "center"
  },
  softHint: {
    color: colors.pencil,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0,
    textAlign: "center"
  }
});
