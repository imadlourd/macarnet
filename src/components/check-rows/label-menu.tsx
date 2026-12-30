// what: the small menu a row's label opens: pick Section, Ingredient, Step or Not sure, or delete the line.
import { useValue } from "@legendapp/state/react";
import { Modal, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native-unistyles";

import { LABELS } from "@/components/check-rows/check-row";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import type { RowKind } from "@/modules/splitter";
import { draftActions, readRowKind } from "@/stores/draft-rows";
import { checkUi$ } from "@/stores/import-store";

const KINDS: RowKind[] = ["section", "ingredient", "step", "unsure"];

const close = () => draftActions.openMenu(null);

// why: a Modal is its own Android window, so gesture-handler touchables need a root inside it.
const ModalRoot = GestureHandlerRootView;

export function LabelMenu() {
  const rowId = useValue(checkUi$.menuRowId);
  const current = useValue(() => (rowId === null ? null : readRowKind(rowId)));

  const pick = (kind: RowKind) => {
    if (rowId !== null) draftActions.setKind(rowId, kind);
    close();
  };

  const remove = () => {
    if (rowId !== null) draftActions.deleteRow(rowId);
    close();
  };

  return (
    <Modal visible={rowId !== null} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      <ModalRoot style={styles.screen}>
        <Pressable variant="ghost" style={styles.scrim} onPress={close} accessibilityLabel={t.common.close} />
        <View style={styles.card}>
          <Text variant="label" tone="muted">
            {t.check.labelMenuTitle}
          </Text>
          {KINDS.map(kind => (
            <Pressable
              key={kind}
              variant={kind === current ? "primary" : "ghost"}
              style={styles.option}
              accessibilityState={{ selected: kind === current }}
              onPress={() => pick(kind)}
            >
              <Text tone={kind === current ? "onAccent" : "default"}>{LABELS[kind]}</Text>
            </Pressable>
          ))}
          <View style={styles.divider} />
          <Pressable variant="ghost" style={styles.option} onPress={remove}>
            <Icon name="delete" size="regular" tone="default" />
            <Text tone="danger">{t.check.deleteRow}</Text>
          </Pressable>
        </View>
      </ModalRoot>
    </Modal>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: theme.space.lg,
    paddingBottom: rt.insets.bottom + theme.space.lg,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 0,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.scrim,
  },
  card: {
    gap: theme.space.xs,
    padding: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.card,
  },
  option: {
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: theme.space.sm,
    paddingVertical: theme.space.md,
  },
  divider: {
    height: theme.border.thin,
    backgroundColor: theme.colors.border,
  },
}));
