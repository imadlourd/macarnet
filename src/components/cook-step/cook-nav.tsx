// what: Cook mode's bottom buttons: a small Back and a wide white Next step, which reads Done on the last step.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";

interface Props {
  isFirst: boolean;
  isLast: boolean;
  onBack: () => void;
  onNext: () => void;
}

export function CookNav({ isFirst, isLast, onBack, onNext }: Props) {
  return (
    <View style={styles.nav}>
      <Pressable
        variant="surface"
        style={styles.back}
        disabled={isFirst}
        accessibilityLabel={t.cook.backStep}
        onPress={onBack}
      >
        <Icon name="previous" size="regular" tone={isFirst ? "muted" : "default"} />
      </Pressable>
      <Pressable variant="ink" style={styles.next} onPress={onNext}>
        <Text variant="label" tone="inverted" style={styles.nextText}>
          {isLast ? t.cook.finish : t.cook.nextStep}
        </Text>
        {isLast ? null : <Icon name="next" size="regular" tone="inverted" />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  nav: {
    flexDirection: "row",
    gap: theme.space.sm,
  },
  back: {
    flex: 1,
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  next: {
    flex: 2,
    flexDirection: "row",
    gap: theme.space.xs,
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  nextText: {
    fontSize: theme.text.body.fontSize,
  },
}));
