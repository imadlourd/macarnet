// what: a fork up or down; with onChange, two buttons (liked, not liked) and one tap picks.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";

import { ForkIcon, type RatingSize } from "./fork-icon";

interface Props {
  up: boolean | null;
  size: RatingSize;
  onChange?: (up: boolean) => void;
}

export function ForkRating({ up, size, onChange }: Props) {
  if (onChange === undefined) {
    if (up === null) return null;
    return (
      <View accessible accessibilityLabel={up ? t.diary.ratingUp : t.diary.ratingDown}>
        <ForkIcon up={up} size={size} />
      </View>
    );
  }

  return (
    <View style={styles.row}>
      {[true, false].map(choice => (
        <Pressable
          key={String(choice)}
          variant="surface"
          style={styles.choice(up === choice)}
          accessibilityRole="radio"
          accessibilityState={{ checked: up === choice }}
          accessibilityLabel={choice ? t.diary.ratingUp : t.diary.ratingDown}
          onPress={() => onChange(choice)}
        >
          <ForkIcon up={choice} size={size} tone={up === choice ? "rated" : "idle"} />
          <Text variant="label" tone={up === choice ? "default" : "muted"}>
            {choice ? t.diary.ratingUp : t.diary.ratingDown}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  row: {
    flexDirection: "row",
    gap: theme.space.sm,
  },
  choice: (chosen: boolean) => ({
    flex: 1,
    gap: theme.space.xs,
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    borderWidth: theme.border.mark,
    borderColor: chosen ? theme.colors.text : theme.colors.border,
  }),
}));
