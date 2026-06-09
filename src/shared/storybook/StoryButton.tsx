import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";
import { colors, storyText } from "./theme";

type StoryButtonProps = {
  label: string;
  onPress: () => void;
  tone?: "primary" | "soft" | "blue" | "green";
  disabled?: boolean;
  style?: ViewStyle;
};

const toneColors = {
  primary: { background: colors.coral, border: "#B95D64", text: "#FFF7E9" },
  soft: { background: colors.cream, border: colors.palePink, text: colors.ink },
  blue: { background: "#BDE5ED", border: colors.blue, text: "#315A72" },
  green: { background: "#D7E7B4", border: colors.green, text: "#425D35" }
};

export function StoryButton({
  label,
  onPress,
  tone = "primary",
  disabled = false,
  style
}: StoryButtonProps) {
  const palette = toneColors[tone];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
          opacity: disabled ? 0.48 : 1,
          transform: [{ translateY: pressed && !disabled ? 2 : 0 }]
        },
        style
      ]}
    >
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 }
  },
  label: {
    fontSize: storyText.body,
    fontWeight: "800",
    letterSpacing: 0,
    textAlign: "center"
  }
});
