// what: the Diary card's wide buttons: ink Save, and a quiet red Delete on a saved entry.
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

interface Props {
  label: string;
  variant: "save" | "delete";
  onPress: () => void;
}

export function CardButton({ label, variant, onPress }: Props) {
  return (
    <Pressable variant={variant === "save" ? "ink" : "surface"} style={styles.button} onPress={onPress}>
      <Text variant="label" tone={variant === "save" ? "inverted" : "danger"} style={styles.text}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  button: {
    paddingVertical: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  text: {
    fontSize: theme.text.body.fontSize,
  },
}));
