import { useRouter } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useAppStore } from "../../features/lesson/state/useAppStore";
import { StoryButton } from "./StoryButton";
import { colors, storyText } from "./theme";

export function LessonExitButton() {
  const router = useRouter();
  const startLesson = useAppStore((state) => state.startLesson);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const exitLesson = () => {
    setConfirmVisible(false);
    router.replace("/lesson-start");
    setTimeout(() => {
      startLesson();
    }, 0);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => setConfirmVisible(true)}
        style={styles.button}
      >
        <Text style={styles.text}>ホーム</Text>
      </Pressable>
      <Modal
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
        transparent
        visible={confirmVisible}
      >
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.title}>ホームにもどる？</Text>
            <Text style={styles.message}>
              このレッスンのとちゅうのろくおんとすすみぐあいはきえちゃうよ。ルルのせいちょうはのこるよ。
            </Text>
            <View style={styles.actions}>
              <StoryButton
                label="つづける"
                onPress={() => setConfirmVisible(false)}
                style={styles.actionButton}
                tone="soft"
              />
              <StoryButton
                label="ホームにもどる"
                onPress={exitLesson}
                style={styles.actionButton}
                tone="blue"
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: "flex-start",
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
  },
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(52, 38, 46, 0.32)",
    paddingHorizontal: 28
  },
  dialog: {
    width: "100%",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(96, 73, 61, 0.18)",
    backgroundColor: "rgba(255, 248, 232, 0.97)",
    paddingHorizontal: 18,
    paddingVertical: 20,
    gap: 14,
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 }
  },
  title: {
    color: colors.ink,
    fontSize: storyText.body,
    fontWeight: "900",
    letterSpacing: 0,
    textAlign: "center"
  },
  message: {
    color: colors.pencil,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 25,
    letterSpacing: 0,
    textAlign: "center"
  },
  actions: {
    gap: 10
  },
  actionButton: {
    minHeight: 50
  }
});
