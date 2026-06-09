import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useAppStore } from "../src/features/lesson/state/useAppStore";
import { LuluCharacter } from "../src/features/lulu/components/LuluCharacter";
import { ScreenFrame } from "../src/shared/storybook/ScreenFrame";
import { SpeechBubble } from "../src/shared/storybook/SpeechBubble";
import { StoryButton } from "../src/shared/storybook/StoryButton";
import { TopStoryLink } from "../src/shared/storybook/TopStoryLink";
import { colors, storyText } from "../src/shared/storybook/theme";

export default function LessonStartRoute() {
  const router = useRouter();
  const startLesson = useAppStore((state) => state.startLesson);
  const leafStage = useAppStore((state) => state.lulu.leafStage);

  return (
    <ScreenFrame background="luluMeadow">
      <View style={styles.container}>
        <TopStoryLink />
        <View style={styles.scene}>
          <SpeechBubble>
            <Text adjustsFontSizeToFit minimumFontScale={0.72} numberOfLines={1} style={styles.speech}>
              きょうもえいごをおしえてね！
            </Text>
          </SpeechBubble>
          <LuluCharacter leafStage={leafStage} size={174} variant="calm" />
        </View>
        <StoryButton
          label="レッスンをはじめる"
          onPress={() => {
            startLesson();
            router.replace("/question-and-teach");
          }}
        />
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    gap: 16
  },
  scene: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 22
  },
  speech: {
    color: colors.ink,
    fontSize: storyText.heading,
    fontWeight: "800",
    lineHeight: 36,
    letterSpacing: 0,
    textAlign: "center"
  }
});
