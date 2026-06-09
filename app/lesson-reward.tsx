import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { firstLesson } from "../src/features/lesson/data/lessons";
import { useAppStore } from "../src/features/lesson/state/useAppStore";
import { ScreenFrame } from "../src/shared/storybook/ScreenFrame";
import { SpeechBubble } from "../src/shared/storybook/SpeechBubble";
import { StoryButton } from "../src/shared/storybook/StoryButton";
import { TopStoryLink } from "../src/shared/storybook/TopStoryLink";
import { colors, storyText } from "../src/shared/storybook/theme";

export default function LessonRewardRoute() {
  const router = useRouter();
  const reward = useAppStore((state) => state.lesson.lastCompletedReward);
  const startLesson = useAppStore((state) => state.startLesson);

  return (
    <ScreenFrame background="luluMeadow">
      <View style={styles.container}>
        <TopStoryLink />
        <View style={styles.scene}>
          <SpeechBubble>
            <Text style={styles.thanks}>ありがとう！</Text>
          </SpeechBubble>
          <View style={styles.rewardCard}>
            <Text style={styles.exp}>⭐ +{reward || firstLesson.rewardExperience}</Text>
            <Text adjustsFontSizeToFit minimumFontScale={0.72} numberOfLines={1} style={styles.growth}>
              はっぱがおおきくなった！
            </Text>
          </View>
          <View style={styles.wordsCard}>
            <Text style={styles.wordsTitle}>きょうのことば</Text>
            <View style={styles.words}>
              {firstLesson.words.map((word) => (
                <Text key={word.id} style={styles.word}>
                  {word.english}
                </Text>
              ))}
            </View>
          </View>
        </View>
        <StoryButton
          label="つづける"
          onPress={() => {
            startLesson();
            router.replace("/lesson-start");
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
    gap: 12
  },
  scene: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  thanks: {
    color: colors.ink,
    fontSize: storyText.heading,
    fontWeight: "900",
    letterSpacing: 0,
    textAlign: "center"
  },
  rewardCard: {
    width: "100%",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(93, 68, 60, 0.18)",
    backgroundColor: "rgba(255, 244, 220, 0.8)",
    paddingVertical: 12,
    alignItems: "center",
    gap: 4
  },
  exp: {
    color: colors.coral,
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: 0
  },
  growth: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: "900",
    lineHeight: 28,
    letterSpacing: 0,
    textAlign: "center"
  },
  wordsCard: {
    width: "100%",
    alignItems: "center",
    gap: 6
  },
  wordsTitle: {
    color: colors.pencil,
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 0
  },
  words: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8
  },
  word: {
    color: colors.lavenderDeep,
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0
  }
});
