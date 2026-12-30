// what: Home's search box; it matches recipe names and ingredient names.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { TextInput } from "@/components/ui/text-input";
import { t } from "@/modules/lang";

interface Props {
  value: string;
  onChange: (text: string) => void;
}

export function SearchBox({ value, onChange }: Props) {
  return (
    <View style={styles.box}>
      <Icon name="search" size="small" tone="muted" />
      <View style={styles.field}>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={t.home.searchPlaceholder}
          accessibilityLabel={t.common.search}
          returnKeyType="search"
          autoCorrect={false}
          style={styles.input}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.xs,
    paddingStart: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.card,
  },
  field: {
    flex: 1,
  },
  input: {
    paddingStart: theme.space.xs,
    borderWidth: 0,
    fontSize: theme.text.label.fontSize,
  },
}));
