import { Image, StyleSheet } from "react-native";
import { screenArtwork, ScreenArtworkKey } from "./screenArtwork";

type ScreenArtworkSlotProps = {
  slot: ScreenArtworkKey;
  size: number;
};

export function ScreenArtworkSlot({ slot, size }: ScreenArtworkSlotProps) {
  const source = screenArtwork[slot];

  if (!source) {
    return null;
  }

  return (
    <Image
      accessibilityIgnoresInvertColors
      resizeMode="contain"
      source={source}
      style={[styles.image, { width: size, height: size }]}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    alignSelf: "center"
  }
});
