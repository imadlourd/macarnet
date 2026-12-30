// what: the fork rating's own vector: pointing up when liked, turned upside down when not.
import Svg, { Path } from "react-native-svg";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import type { RatingSize } from "./plate-icon";

export type { RatingSize };

const ThemedSvg = withUnistyles(Svg);

const FORK = "M7 2h1.4v6.2h1.3V2h1.4v6.2h1.3V2h1.4v7.3c0 1.7-1.1 3-2.6 3.4V22h-2.2v-9.3C7.5 12.3 7 11 7 9.3z";

// why: the drawn fork sits left of centre, so it is moved across to balance the upside-down turn.
const CENTRED = "translate(2.5 0)";

// why: an unchosen fork on the Diary card is grey, so only the chosen answer has colour.
type Tone = "rated" | "idle";

interface Props {
  up: boolean;
  size: RatingSize;
  tone?: Tone;
}

export function ForkIcon({ up, size, tone = "rated" }: Props) {
  return (
    <ThemedSvg
      viewBox="0 0 24 24"
      style={styles.turn(up)}
      uniProps={theme => {
        const side = size === "row" ? theme.size.rating : theme.size.ratingInput;
        const color = up ? theme.colors.have : theme.colors.danger;
        return { width: side, height: side, color: tone === "idle" ? theme.colors.textMuted : color };
      }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path d={FORK} fill="currentColor" transform={CENTRED} />
    </ThemedSvg>
  );
}

const styles = StyleSheet.create({
  turn: (up: boolean) => ({ transform: [{ rotate: up ? "0deg" : "180deg" }] }),
});
