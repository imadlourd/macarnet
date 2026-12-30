// what: the plate rating's own vector: a full plate, a half plate (left half filled) or an empty plate.
import Svg, { Circle, Path } from "react-native-svg";
import { withUnistyles } from "react-native-unistyles";

import type { PlateFill } from "@/modules/diary";

export type RatingSize = "row" | "input";

const ThemedSvg = withUnistyles(Svg);
const ThemedCircle = withUnistyles(Circle);

const CENTRE = 12;
const DISH = 10;
const RIM = 9.2;
const WELL = 6;
const RIM_WIDTH = 1.6;
const WELL_WIDTH = 1.3;
const SHINE = 0.55;
const FAINT = 0.4;

interface Props {
  fill: PlateFill;
  size: RatingSize;
}

export function PlateIcon({ fill, size }: Props) {
  return (
    <ThemedSvg
      viewBox="0 0 24 24"
      uniProps={theme => {
        const side = size === "row" ? theme.size.rating : theme.size.ratingInput;
        return { width: side, height: side, color: theme.colors.accent };
      }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {fill === "full" ? (
        <>
          <Circle cx={CENTRE} cy={CENTRE} r={DISH} fill="currentColor" />
          <ThemedCircle
            cx={CENTRE}
            cy={CENTRE}
            r={WELL}
            fill="none"
            strokeWidth={WELL_WIDTH}
            strokeOpacity={SHINE}
            uniProps={theme => ({ stroke: theme.colors.card })}
          />
        </>
      ) : (
        <>
          <Circle cx={CENTRE} cy={CENTRE} r={RIM} fill="none" stroke="currentColor" strokeWidth={RIM_WIDTH} />
          {fill === "half" ? <Path d="M12 2a10 10 0 0 0 0 20z" fill="currentColor" /> : null}
          <Circle
            cx={CENTRE}
            cy={CENTRE}
            r={WELL}
            fill="none"
            stroke="currentColor"
            strokeOpacity={FAINT}
            strokeWidth={WELL_WIDTH}
          />
        </>
      )}
    </ThemedSvg>
  );
}
