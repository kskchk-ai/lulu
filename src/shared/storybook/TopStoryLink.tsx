import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "./theme";

export function TopStoryLink() {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/story")}
      style={styles.link}
    >
      <Text style={styles.text}>おはなし</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: "flex-end",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(96, 73, 61, 0.18)",
    backgroundColor: "rgba(255, 244, 220, 0.82)",
    paddingHorizontal: 14,
    paddingVertical: 7
  },
  text: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0
  }
});
