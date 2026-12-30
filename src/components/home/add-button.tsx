// what: Home's floating "+", which opens Add a recipe.
import { router } from "expo-router";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { t } from "@/modules/lang";

export function AddButton() {
  return (
    <Pressable
      variant="ink"
      style={styles.fab}
      accessibilityLabel={t.home.addTitle}
      onPress={() => router.push("/add")}
    >
      <Icon name="add" size="tab" tone="inverted" />
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  fab: {
    position: "absolute",
    right: theme.space.lg,
    bottom: theme.space.lg,
    width: theme.size.fab,
    height: theme.size.fab,
    paddingHorizontal: 0,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    boxShadow: theme.shadow.fab,
  },
}));
