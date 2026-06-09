import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from "react-native-reanimated";
import { storyPages } from "../src/features/story/data/storyPages";
import { useAppStore } from "../src/features/lesson/state/useAppStore";
import { ScreenFrame } from "../src/shared/storybook/ScreenFrame";
import { StoryButton } from "../src/shared/storybook/StoryButton";
import { colors } from "../src/shared/storybook/theme";

const STORY_ARTWORK_ASPECT_RATIO = 1046 / 1344;

export default function StoryRoute() {
  const router = useRouter();
  const markStorySeen = useAppStore((state) => state.markStorySeen);
  const [pageIndex, setPageIndex] = useState(0);
  const [isTurning, setIsTurning] = useState(false);
  const [turningPages, setTurningPages] = useState<{
    fromIndex: number;
    toIndex: number;
    direction: 1 | -1;
  } | null>(null);
  const pageTurn = useSharedValue(1);
  const turnDirection = useSharedValue(1);
  const turningFromPage = turningPages ? storyPages[turningPages.fromIndex] : null;
  const isLastPage = pageIndex === storyPages.length - 1;
  const visiblePageIndex = turningPages?.toIndex ?? pageIndex;

  const finishStory = () => {
    markStorySeen();
    router.replace("/lesson-start");
  };

  useEffect(() => {
    storyPages.forEach((storyPage) => {
      const asset = Image.resolveAssetSource(storyPage.source);
      if (asset?.uri) {
        void Image.prefetch(asset.uri);
      }
    });
  }, []);

  const finishPageTurn = (nextPageIndex: number) => {
    setPageIndex(nextPageIndex);
    setTimeout(() => {
      setTurningPages(null);
      setIsTurning(false);
    }, 90);
  };

  const cancelPageTurn = () => {
    setTurningPages(null);
    setIsTurning(false);
  };

  const turnToPage = (nextPageIndex: number, direction: 1 | -1) => {
    if (isTurning || nextPageIndex < 0 || nextPageIndex >= storyPages.length) {
      return;
    }

    setIsTurning(true);
    setTurningPages({ fromIndex: pageIndex, toIndex: nextPageIndex, direction });
    turnDirection.value = direction;
    pageTurn.value = 0;
    pageTurn.value = withTiming(1, { duration: 760 }, (done) => {
      if (done) {
        runOnJS(finishPageTurn)(nextPageIndex);
        return;
      }
      runOnJS(cancelPageTurn)();
    });
  };

  const turningFrontStyle = useAnimatedStyle(() => {
    const direction = turnDirection.value;
    const rotation = interpolate(pageTurn.value, [0, 0.5, 1], [0, -86 * direction, -172 * direction]);
    const opacity = interpolate(pageTurn.value, [0, 0.48, 0.56, 1], [1, 1, 0, 0]);

    return {
      opacity,
      transformOrigin: direction > 0 ? "left center" : "right center",
      transform: [
        { perspective: 1200 },
        { rotateY: `${rotation}deg` }
      ]
    };
  });

  const turningShadowStyle = useAnimatedStyle(() => {
    const direction = turnDirection.value;
    const rotation = interpolate(pageTurn.value, [0, 0.5, 1], [0, -82 * direction, -164 * direction]);
    const opacity = interpolate(pageTurn.value, [0, 0.18, 0.5, 0.82, 1], [0, 0.18, 0.32, 0.16, 0]);

    return {
      opacity,
      transformOrigin: direction > 0 ? "left center" : "right center",
      transform: [
        { perspective: 1200 },
        { rotateY: `${rotation}deg` }
      ]
    };
  });

  const pageLiftStyle = useAnimatedStyle(() => {
    const lift = interpolate(pageTurn.value, [0, 0.5, 1], [0, -6, 0]);
    const scale = interpolate(pageTurn.value, [0, 0.5, 1], [1, 1.015, 1]);

    return {
      transform: [{ translateY: lift }, { scale }]
    };
  });

  return (
    <ScreenFrame>
      <View style={styles.container}>
        <Animated.View style={[styles.bookShell, pageLiftStyle]}>
          <View style={styles.pageStage}>
            <View style={styles.pageLayer}>
              {storyPages.map((storyPage, index) => (
                <Image
                  key={storyPage.id}
                  source={storyPage.source}
                  resizeMode="cover"
                  style={[
                    styles.stackedImage,
                    index === visiblePageIndex ? styles.visibleImage : styles.hiddenImage
                  ]}
                />
              ))}
            </View>
            {turningPages && turningFromPage ? (
              <>
                <Animated.View style={[styles.turningLayer, turningFrontStyle]}>
                  <Image source={turningFromPage.source} resizeMode="cover" style={styles.image} />
                  <View
                    style={[
                      styles.pageEdge,
                      turningPages?.direction === 1 ? styles.pageEdgeRight : styles.pageEdgeLeft
                    ]}
                  />
                </Animated.View>
                <Animated.View style={[styles.turnShadow, turningShadowStyle]} />
              </>
            ) : null}
          </View>
        </Animated.View>
        <View style={styles.controls}>
          <StoryButton
            disabled={pageIndex === 0 || isTurning}
            label="まえ"
            onPress={() => turnToPage(pageIndex - 1, -1)}
            style={styles.smallButton}
            tone="soft"
          />
          <StoryButton
            disabled={isTurning}
            label={isLastPage ? "レッスンへ" : "つぎ"}
            onPress={() => {
              if (isLastPage) {
                finishStory();
                return;
              }
              turnToPage(pageIndex + 1, 1);
            }}
            style={styles.mainButton}
          />
        </View>
        <StoryButton label="スキップ" onPress={finishStory} tone="blue" />
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 10,
    justifyContent: "center"
  },
  bookShell: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "flex-start",
    overflow: "hidden"
  },
  pageStage: {
    width: "116%",
    aspectRatio: STORY_ARTWORK_ASPECT_RATIO,
    borderRadius: 9,
    backgroundColor: "#FFF1D0",
    overflow: "hidden",
    shadowColor: colors.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 7 }
  },
  pageLayer: {
    ...StyleSheet.absoluteFill,
    backfaceVisibility: "hidden",
    backgroundColor: "#FFF1D0"
  },
  turningLayer: {
    ...StyleSheet.absoluteFill,
    backfaceVisibility: "hidden",
    backgroundColor: "#FFF1D0",
    shadowColor: colors.shadow,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 }
  },
  stackedImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
    borderRadius: 9
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 9
  },
  visibleImage: {
    opacity: 1
  },
  hiddenImage: {
    opacity: 0
  },
  pageEdge: {
    position: "absolute",
    top: 12,
    bottom: 12,
    width: 3,
    borderRadius: 3,
    backgroundColor: "rgba(105, 70, 58, 0.15)"
  },
  pageEdgeLeft: {
    left: 0
  },
  pageEdgeRight: {
    right: 0
  },
  turnShadow: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(70, 46, 51, 0.32)",
    backfaceVisibility: "hidden"
  },
  controls: {
    flexDirection: "row",
    gap: 10
  },
  smallButton: {
    flex: 0.8
  },
  mainButton: {
    flex: 1.2
  }
});
