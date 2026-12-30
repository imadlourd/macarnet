// what: one Draft line on the Check screen: its text (tap to edit) and its label (tap for the label menu).
import { useValue } from "@legendapp/state/react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { RowEditor } from "@/components/check-rows/row-editor";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import type { RowKind } from "@/modules/splitter";
import { draftActions, readRowKind, readRowText } from "@/stores/draft-rows";
import { checkUi$ } from "@/stores/import-store";

export const LABELS: Record<RowKind, string> = {
  section: t.check.labelSection,
  ingredient: t.check.labelIngredient,
  step: t.check.labelStep,
  unsure: t.check.labelUnsure,
};

interface Props {
  id: string;
}

export function CheckRow({ id }: Props) {
  const editing = useValue(() => checkUi$.editingRowId.get() === id);
  const kind = useValue(() => readRowKind(id));
  const text = useValue(() => readRowText(id));

  return (
    <View style={styles.row(kind === "unsure")}>
      {editing ? (
        <RowEditor key={id} id={id} text={text} />
      ) : (
        <Pressable variant="ghost" style={styles.textButton} onPress={() => draftActions.editRow(id)}>
          <Text variant={kind === "section" ? "label" : "body"}>{text}</Text>
        </Pressable>
      )}
      <Pressable
        variant="ghost"
        style={styles.label(kind)}
        accessibilityLabel={`${LABELS[kind]}. ${t.check.labelMenuTitle}`}
        onPress={() => draftActions.openMenu(id)}
      >
        <Text variant="caption" style={styles.labelText(kind)}>
          {LABELS[kind]}
        </Text>
        {kind === "unsure" ? <Icon name="expand" size="small" tone="muted" /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  row: (unsure: boolean) => ({
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
    paddingVertical: theme.space.xs,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    borderWidth: theme.border.mark,
    borderColor: unsure ? theme.colors.accent : theme.colors.card,
    backgroundColor: theme.colors.card,
  }),
  textButton: {
    flex: 1,
    alignItems: "flex-start",
    paddingHorizontal: 0,
  },
  label: (kind: RowKind) => ({
    flexDirection: "row",
    gap: theme.space.xs,
    paddingVertical: theme.space.xs,
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.sm,
    borderCurve: theme.curve,
    backgroundColor: {
      section: theme.colors.text,
      ingredient: theme.colors.haveSoft,
      step: theme.colors.note,
      unsure: theme.colors.background,
    }[kind],
  }),
  labelText: (kind: RowKind) => ({
    fontWeight: theme.text.label.fontWeight,
    color: {
      section: theme.colors.textInverted,
      ingredient: theme.colors.have,
      step: theme.colors.noteInk,
      unsure: theme.colors.textMuted,
    }[kind],
  }),
}));
