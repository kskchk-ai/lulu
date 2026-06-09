import { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from "react-native-reanimated";

export type LuluVariant = "calm" | "listening" | "practice" | "checking" | "reward";

type LuluCharacterProps = {
  expression?: "calm" | "surprise";
  size?: number;
  variant?: LuluVariant;
  leafStage?: number;
  speaking?: boolean;
};

const LULU_SOURCES = {
  calm: require("../../../../assets/lulu/lulu-canonical.png"),
  surprise: require("../../../../assets/lulu/lulu-surprise.png")
};

export function LuluCharacter({
  expression = "calm",
  size = 180,
  variant = "calm"
}: LuluCharacterProps) {
  const bounce = useSharedValue(0);
  const source = LULU_SOURCES[expression];
  const sourceAsset = Image.resolveAssetSource(source);
  const imageHeight = size * (sourceAsset.height / sourceAsset.width);

  useEffect(() => {
    const duration = variant === "calm" ? 1300 : 420;

    bounce.value = withRepeat(
      withSequence(
        withTiming(-7, { duration }),
        withTiming(0, { duration })
      ),
      -1,
      true
    );
  }, [bounce, variant]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }]
  }));

  return (
    <View style={[styles.wrap, { width: size, height: imageHeight + size * 0.1 }]}>
      <Animated.View style={[styles.lulu, animatedStyle]}>
        <Image
          accessibilityIgnoresInvertColors
          resizeMode="contain"
          source={source}
          style={{ width: size, height: imageHeight }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center"
  },
  lulu: {
    alignItems: "center",
    justifyContent: "center"
  }
});
