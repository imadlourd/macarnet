// what: the yellow Next-time note box, shown only when the recipe has one.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";

interface Props {
  note: string;
}

export function NextTimeNote({ note }: Props) {
  if (note.trim() === "") return null;

  return (
    <View style={styles.box}>
      <Icon name="diary" size="small" tone="note" />
      <Text variant="label" style={styles.text}>
        <Text variant="label" style={styles.lead}>{`${t.recipe.nextTimeLabel} `}</Text>
        {note.trim()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  box: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.space.sm,
    paddingVertical: theme.space.sm,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.note,
  },
  text: {
    flex: 1,
    fontWeight: theme.text.body.fontWeight,
  },
  lead: {
    fontWeight: theme.text.title.fontWeight,
  },
}));
