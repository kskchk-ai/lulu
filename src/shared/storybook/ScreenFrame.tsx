import { LinearGradient } from "expo-linear-gradient";
import { PropsWithChildren } from "react";
import { ImageBackground, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "./theme";

type ScreenFrameProps = PropsWithChildren<{
  background?: "storybook" | "luluMeadow";
  footer?: React.ReactNode;
}>;

const luluMeadowBackground = require("../../../assets/backgrounds/lulu-background-iphone17pro.png");

const stars = [
  { top: "9%", left: "13%", size: 11, opacity: 0.7 },
  { top: "14%", right: "10%", size: 17, opacity: 0.82 },
  { top: "31%", left: "7%", size: 8, opacity: 0.6 },
  { top: "45%", right: "9%", size: 10, opacity: 0.72 },
  { bottom: "19%", left: "17%", size: 15, opacity: 0.68 },
  { bottom: "13%", right: "16%", size: 9, opacity: 0.74 }
] as const;

export function ScreenFrame({ background = "storybook", children, footer }: ScreenFrameProps) {
  const paperStyle = background === "luluMeadow" ? styles.paperOnImage : styles.paper;

  const content = (
    <>
      <SafeAreaView style={styles.safeArea}>
        <View style={paperStyle}>{children}</View>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </SafeAreaView>
    </>
  );

  if (background === "luluMeadow") {
    return (
      <ImageBackground
        source={luluMeadowBackground}
        resizeMode="cover"
        style={styles.backgroundImage}
      >
        <View style={styles.imageTint}>{content}</View>
      </ImageBackground>
    );
  }

  return (
    <LinearGradient
      colors={["#8B79D3", "#DFA6BA", "#F7CF88", "#F6E6B7"]}
      locations={[0, 0.42, 0.72, 1]}
      style={styles.gradient}
    >
      {stars.map((star, index) => (
        <View
          key={index}
          style={[
            styles.star,
            {
              width: star.size,
              height: star.size,
              opacity: star.opacity,
              top: "top" in star ? star.top : undefined,
              bottom: "bottom" in star ? star.bottom : undefined,
              left: "left" in star ? star.left : undefined,
              right: "right" in star ? star.right : undefined
            }
          ]}
        />
      ))}
      {content}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1
  },
  backgroundImage: {
    flex: 1,
    backgroundColor: "#F8E7BE"
  },
  imageTint: {
    flex: 1,
    backgroundColor: "rgba(255, 244, 220, 0.08)"
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 12
  },
  paper: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(93, 68, 60, 0.16)",
    backgroundColor: "rgba(255, 243, 219, 0.38)",
    paddingHorizontal: 14,
    paddingVertical: 16,
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }
  },
  paperOnImage: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 16
  },
  star: {
    position: "absolute",
    borderRadius: 4,
    backgroundColor: colors.yellow,
    transform: [{ rotate: "45deg" }]
  },
  footer: {
    paddingTop: 10
  }
});
