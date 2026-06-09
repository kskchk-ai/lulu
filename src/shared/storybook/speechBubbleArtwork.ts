import { ImageSourcePropType, Insets } from "react-native";

export type SpeechBubbleArtworkVariant = "lulu";

type SpeechBubbleArtwork = {
  source: ImageSourcePropType | null;
  capInsets: Insets;
};

export const speechBubbleArtwork: Record<SpeechBubbleArtworkVariant, SpeechBubbleArtwork> = {
  lulu: {
    // Later: replace null with require("../../../assets/ui/speech-bubble-lulu@3x.png").
    source: null,
    capInsets: { top: 52, left: 52, bottom: 72, right: 52 }
  }
};
