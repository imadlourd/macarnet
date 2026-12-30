// what: which Cook mode step is showing, and the slide between steps; buttons and the swipe both go through goTo.
import { useState } from "react";
import { SnappySpringConfigWithDuration, useSharedValue, withSpring } from "react-native-reanimated";
import { UnistylesRuntime } from "react-native-unistyles";

export interface StepPager {
  index: number;
  count: number;
  width: number;
  offset: ReturnType<typeof useSharedValue<number>>;
  goTo: (index: number) => void;
  // why: the swipe already animated the slide on the UI thread, so it only tells React where it landed.
  landed: (index: number) => void;
}

export const useStepPager = (count: number): StepPager => {
  const [index, setIndex] = useState(0);
  // why: Cook mode is portrait only, so the width read when it opens holds for the whole session.
  const [width] = useState(() => UnistylesRuntime.screen.width);
  const offset = useSharedValue(0);

  const goTo = (next: number) => {
    const clamped = Math.min(Math.max(0, next), Math.max(0, count - 1));
    setIndex(clamped);
    offset.set(withSpring(-clamped * width, SnappySpringConfigWithDuration));
  };

  return { index, count, width, offset, goTo, landed: setIndex };
};
