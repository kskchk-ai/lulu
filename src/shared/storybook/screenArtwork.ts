import type { ImageSourcePropType } from "react-native";

export type ScreenArtworkKey = "home" | "learning";

// Future artwork can be enabled by replacing null with require("../../../assets/...")
// while keeping screen components unchanged.
export const screenArtwork: Record<ScreenArtworkKey, ImageSourcePropType | null> = {
  home: null,
  learning: null
};
