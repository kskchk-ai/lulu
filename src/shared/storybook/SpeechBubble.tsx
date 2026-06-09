import { Children, cloneElement, isValidElement, PropsWithChildren, ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { colors } from "./theme";

type SpeechBubbleProps = PropsWithChildren<{
  variant?: "lulu";
}>;

type TextLikeProps = {
  children?: React.ReactNode;
  style?: unknown;
};

function enhanceTextChild(child: React.ReactNode) {
  if (!isValidElement<TextLikeProps>(child)) {
    return child;
  }

  return cloneElement(child as ReactElement<TextLikeProps>, {
    style: [child.props.style, styles.telepathyText]
  });
}

export function SpeechBubble({ children }: SpeechBubbleProps) {
  return (
    <View style={styles.wrap}>
      {Children.map(children, enhanceTextChild)}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: "stretch",
    paddingHorizontal: 8,
    paddingVertical: 6
  },
  telepathyText: {
    textShadowColor: colors.cream,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8
  }
});
