// what: Cook mode's steps side by side, one screen wide each; a sideways swipe slides to the next or previous step.
import type { ReactNode } from "react";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  SnappySpringConfigWithDuration,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import { scheduleOnRN } from "react-native-worklets";

import type { StepPager as Pager } from "@/hooks/use-step-pager";

interface Props {
  pager: Pager;
  children: ReactNode;
}

const ACTIVATE = 16;
const EDGE_RESISTANCE = 0.3;
const FLICK = 600;
const HALF = 0.5;

// why: past either end the step only follows the finger at a third of its speed, which says "nothing more here".
function resist(raw: number, min: number) {
  "worklet";
  if (raw > 0) return raw * EDGE_RESISTANCE;
  if (raw < min) return min + (raw - min) * EDGE_RESISTANCE;
  return raw;
}

// why: half a screen or a flick moves one step, whichever comes first.
function stepFor(moved: number, velocity: number) {
  "worklet";
  if (moved > HALF || velocity < -FLICK) return 1;
  if (moved < -HALF || velocity > FLICK) return -1;
  return 0;
}

export function StepPager({ pager, children }: Props) {
  const { offset, width, count, landed } = pager;
  const start = useSharedValue(0);

  const pan = usePanGesture({
    activeOffsetX: [-ACTIVATE, ACTIVATE],
    failOffsetY: [-ACTIVATE, ACTIVATE],
    onActivate: () => {
      start.set(offset.get());
    },
    onUpdate: e => {
      offset.set(resist(start.get() + e.translationX, -(count - 1) * width));
    },
    onDeactivate: e => {
      const from = Math.round(-start.get() / width);
      const moved = -(offset.get() - start.get()) / width;
      const target = Math.min(Math.max(0, from + stepFor(moved, e.velocityX)), count - 1);
      offset.set(withSpring(-target * width, { ...SnappySpringConfigWithDuration, velocity: e.velocityX }));
      scheduleOnRN(landed, target);
    },
  });

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.row(count * width), slide]}>{children}</Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  row: (width: number) => ({
    flex: 1,
    flexDirection: "row",
    width,
  }),
});
