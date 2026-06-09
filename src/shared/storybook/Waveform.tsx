import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  withSpring
} from "react-native-reanimated";
import { colors } from "./theme";

type WaveformProps = {
  values: number[];
};

export function Waveform({ values }: WaveformProps) {
  return (
    <View style={styles.wrap}>
      {values.map((value, index) => (
        <WaveBar key={index} value={value} />
      ))}
    </View>
  );
}

function WaveBar({ value }: { value: number }) {
  const style = useAnimatedStyle(() => ({
    height: withSpring(12 + value * 34, { damping: 16, stiffness: 130 })
  }));

  return <Animated.View style={[styles.bar, style]} />;
}

const styles = StyleSheet.create({
  wrap: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 8
  },
  bar: {
    width: 10,
    borderRadius: 6,
    backgroundColor: colors.sky,
    borderWidth: 1,
    borderColor: "rgba(49, 90, 114, 0.25)"
  }
});

