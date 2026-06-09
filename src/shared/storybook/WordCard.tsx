import { Pressable, StyleSheet, Text, View } from "react-native";
import { LessonWord } from "../../features/lesson/data/lessons";
import { colors, storyText } from "./theme";

type WordCardProps = {
  word: LessonWord;
  active: boolean;
  onPress: () => void;
};

export function WordCard({ word, active, onPress }: WordCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: active || pressed ? word.cardTint : "rgba(255, 246, 226, 0.9)",
          borderColor: active || pressed ? "rgba(96, 73, 61, 0.54)" : "rgba(96, 73, 61, 0.34)",
          transform: [{ translateY: active || pressed ? 2 : 0 }]
        }
      ]}
    >
      <View style={styles.emojiBadge}>
        <Text style={styles.emoji}>{word.emoji}</Text>
      </View>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.english}>
        {word.english}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    minHeight: 142,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 }
  },
  emojiBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
    borderWidth: 1,
    borderColor: "rgba(107, 86, 74, 0.28)"
  },
  emoji: {
    fontSize: 30
  },
  english: {
    color: colors.ink,
    fontSize: storyText.body,
    fontWeight: "800",
    letterSpacing: 0,
    textAlign: "center"
  }
});
