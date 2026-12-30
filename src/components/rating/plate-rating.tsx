// what: 0.5 to 5 plates; with onChange, tap a plate's right side for whole, its left side (or tap again) for half.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { plateFills, plateStep, plateTap } from "@/modules/diary";
import { t } from "@/modules/lang";

import { PlateIcon, type RatingSize } from "./plate-icon";

interface Props {
  value: number;
  size: RatingSize;
  onChange?: (value: number) => void;
}

const valueText = (value: number) => (value === 0 ? t.diary.noRating : t.diary.platesOf(value));

export function PlateRating({ value, size, onChange }: Props) {
  const fills = plateFills(value);

  if (onChange === undefined) {
    return (
      <View style={styles.row} accessible accessibilityLabel={`${t.diary.rating}: ${valueText(value)}`}>
        {fills.map((fill, i) => (
          // oxlint-disable-next-line react/no-array-index-key -- why: the five plates are fixed positions.
          <PlateIcon key={i} fill={fill} size={size} />
        ))}
      </View>
    );
  }

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t.diary.rating}
      accessibilityValue={{ text: valueText(value) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={event => onChange(plateStep(value, event.nativeEvent.actionName === "increment" ? 1 : -1))}
    >
      {fills.map((fill, i) => (
        // oxlint-disable-next-line react/no-array-index-key -- why: the five plates are fixed positions.
        <View key={i} style={styles.plate}>
          <PlateIcon fill={fill} size={size} />
          <View style={styles.halves}>
            <Pressable variant="ghost" style={styles.half} onPress={() => onChange(plateTap(value, i, "left"))} />
            <Pressable variant="ghost" style={styles.half} onPress={() => onChange(plateTap(value, i, "right"))} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.xs,
  },
  plate: {
    padding: theme.space.xs,
    // why: a thumb needs at least 24 dp per half-plate and 48 dp of height, whatever size the plate is drawn at.
    minWidth: theme.size.plateHalfHit * 2,
    minHeight: theme.size.ratingHit,
    alignItems: "center",
    justifyContent: "center",
  },
  halves: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
  },
  half: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: 0,
    borderCurve: theme.curve,
  },
}));
