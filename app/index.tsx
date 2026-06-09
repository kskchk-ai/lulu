import { Redirect } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useAppStore } from "../src/features/lesson/state/useAppStore";
import { ScreenFrame } from "../src/shared/storybook/ScreenFrame";
import { colors, storyText } from "../src/shared/storybook/theme";

export default function IndexRoute() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const hasSeenStory = useAppStore((state) => state.hasSeenStory);

  if (!hasHydrated) {
    return (
      <ScreenFrame background="luluMeadow">
        <View style={styles.loading}>
          <Text style={styles.loadingText}>ルルがじゅんびしているよ</Text>
        </View>
      </ScreenFrame>
    );
  }

  return <Redirect href={hasSeenStory ? "/lesson-start" : "/story"} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 18
  },
  loadingText: {
    color: colors.ink,
    fontSize: storyText.body,
    fontWeight: "800",
    letterSpacing: 0
  }
});
