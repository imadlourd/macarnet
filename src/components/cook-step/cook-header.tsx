// what: Cook mode's top: "STEP 3 / 7", the menu and the close button, then the saffron progress bar.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { type MenuAction, MoreMenu } from "@/components/ui/more-menu";
import { Pressable } from "@/components/ui/pressable";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";

interface Props {
  index: number;
  count: number;
  actions: MenuAction[];
  onClose: () => void;
}

const PERCENT = 100;

export function CookHeader({ index, count, actions, onClose }: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.top}>
        <Text variant="label" tone="muted">
          {t.cook.stepOf(index + 1, count)}
        </Text>
        <View style={styles.buttons}>
          <MoreMenu actions={actions} />
          <Pressable variant="ghost" style={styles.close} accessibilityLabel={t.cook.close} onPress={onClose}>
            <Icon name="close" size="regular" tone="muted" />
          </Pressable>
        </View>
      </View>
      <ProgressBar percent={count === 0 ? 0 : ((index + 1) / count) * PERCENT} variant="bold" />
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  header: {
    gap: theme.space.sm,
    paddingHorizontal: theme.space.lg,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
  },
  close: {
    width: theme.size.roundButton,
    height: theme.size.roundButton,
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
  },
}));
