// what: the "Move to" choices that open on a long-press: one chip per shop section.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t, type ShopSection } from "@/modules/lang";
import { SECTION_ORDER } from "@/modules/shopping";

interface Props {
  name: string;
  current: ShopSection;
  onPick: (section: ShopSection) => void;
  onClose: () => void;
}

export function SectionPicker({ name, current, onPick, onClose }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text variant="label" style={styles.title} numberOfLines={1}>
          {`${t.shopping.moveTo} · ${name}`}
        </Text>
        <Pressable variant="ghost" accessibilityLabel={t.common.close} onPress={onClose}>
          <Icon name="close" size="small" tone="muted" />
        </Pressable>
      </View>
      <View style={styles.chips}>
        {SECTION_ORDER.map(section => (
          <Pressable
            key={section}
            variant={section === current ? "primary" : "ghost"}
            style={styles.chip(section === current)}
            onPress={() => onPick(section)}
          >
            <Text variant="caption" tone={section === current ? "onAccent" : "default"}>
              {t.shopping.sections[section]}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  card: {
    gap: theme.space.sm,
    padding: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.card,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    flex: 1,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.space.sm,
  },
  chip: (active: boolean) => ({
    paddingVertical: theme.space.xs,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    borderWidth: theme.border.thin,
    borderColor: active ? theme.colors.accent : theme.colors.border,
  }),
}));
