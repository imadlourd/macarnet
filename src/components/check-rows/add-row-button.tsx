// what: "Add a row" under an edited recipe's rows; the new row opens for typing.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import { draftActions } from "@/stores/draft-rows";

export function AddRowButton() {
  return (
    <View style={styles.footer}>
      <Pressable variant="surface" style={styles.button} onPress={() => draftActions.addRow()}>
        <Icon name="add" size="small" tone="default" />
        <Text variant="label">{t.check.addRow}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  footer: {
    paddingTop: theme.space.sm,
  },
  button: {
    flexDirection: "row",
    gap: theme.space.sm,
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
}));
