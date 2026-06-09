import { ImageSourcePropType } from "react-native";

export type StoryPage = {
  id: string;
  source: ImageSourcePropType;
};

export const storyPages: StoryPage[] = [
  {
    id: "arrival",
    source: require("../../../../assets/story/cropped/story-1.png")
  },
  {
    id: "hello-earth",
    source: require("../../../../assets/story/cropped/story-2.png")
  },
  {
    id: "lulu-wonders",
    source: require("../../../../assets/story/cropped/story-3.png")
  },
  {
    id: "english-book",
    source: require("../../../../assets/story/cropped/story-4.png")
  },
  {
    id: "please-teach",
    source: require("../../../../assets/story/cropped/story-5.png")
  },
  {
    id: "lets-start",
    source: require("../../../../assets/story/cropped/story-6.png")
  }
];
