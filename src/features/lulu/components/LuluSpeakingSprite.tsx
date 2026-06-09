import { useEffect, useState } from "react";
import { Image, StyleSheet, View } from "react-native";

type LuluSpeakingSpriteProps = {
  size?: number;
  speaking?: boolean;
};

const SPEAKING_FRAMES = [
  require("../../../../assets/lulu/speaking/lulu-speaking-1.png"),
  require("../../../../assets/lulu/speaking/lulu-speaking-2.png"),
  require("../../../../assets/lulu/speaking/lulu-speaking-3.png"),
  require("../../../../assets/lulu/speaking/lulu-speaking-4.png"),
  require("../../../../assets/lulu/speaking/lulu-speaking-5.png"),
  require("../../../../assets/lulu/speaking/lulu-speaking-6.png"),
  require("../../../../assets/lulu/speaking/lulu-speaking-7.png"),
  require("../../../../assets/lulu/speaking/lulu-speaking-8.png")
];

const FRAME_ASSET = Image.resolveAssetSource(SPEAKING_FRAMES[0]);
const FRAME_ASPECT_RATIO = FRAME_ASSET.height / FRAME_ASSET.width;
const FRAME_INTERVAL_MS = 115;

export function LuluSpeakingSprite({ size = 150, speaking = false }: LuluSpeakingSpriteProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const imageHeight = size * FRAME_ASPECT_RATIO;

  useEffect(() => {
    if (!speaking) {
      setFrameIndex(0);
      return () => undefined;
    }

    const interval = setInterval(() => {
      setFrameIndex((index) => (index + 1) % SPEAKING_FRAMES.length);
    }, FRAME_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [speaking]);

  return (
    <View style={[styles.wrap, { width: size, height: imageHeight }]}>
      <Image
        accessibilityIgnoresInvertColors
        resizeMode="contain"
        source={SPEAKING_FRAMES[frameIndex]}
        style={{ width: size, height: imageHeight }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center"
  }
});
