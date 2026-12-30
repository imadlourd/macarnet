// what: the "Add a timer" box from Cook mode's menu: a name and a number of minutes, started at once.
import { useRef } from "react";
import { Alert, Modal, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { t } from "@/modules/lang";

interface Props {
  onStart: (label: string, minutes: number) => void;
  onClose: () => void;
}

// why: a Modal is its own Android window, so gesture-handler touchables need a root inside it.
const ModalRoot = GestureHandlerRootView;

const MAX_MINUTES = 24 * 60;

const minutesOf = (text: string): number | null => {
  const value = Number(text.trim().replace(",", "."));
  return Number.isFinite(value) && value > 0 && value <= MAX_MINUTES ? value : null;
};

export function AddTimerDialog({ onStart, onClose }: Props) {
  // why: the boxes own their text while typing; Start reads the last values, so keystrokes re-render nothing.
  const name = useRef("");
  const minutes = useRef("");

  const start = () => {
    const value = minutesOf(minutes.current);
    if (value === null) {
      Alert.alert(t.cook.minutesInvalid);
      return;
    }
    onStart(name.current.trim() === "" ? t.timer.defaultName : name.current.trim(), value);
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <ModalRoot style={styles.screen}>
        <Pressable variant="ghost" style={styles.scrim} onPress={onClose} accessibilityLabel={t.common.close} />
        <View style={styles.card}>
          <Text variant="title">{t.cook.addTimer}</Text>
          <TextInput
            label={t.cook.timerName}
            placeholder={t.timer.defaultName}
            onChangeText={value => {
              name.current = value;
            }}
            autoFocus
            autoCapitalize="sentences"
            returnKeyType="next"
          />
          <TextInput
            label={t.cook.timerMinutes}
            placeholder={t.cook.timerMinutesHint}
            keyboardType="decimal-pad"
            onChangeText={value => {
              minutes.current = value;
            }}
            returnKeyType="done"
            onSubmitEditing={start}
          />
          <View style={styles.buttons}>
            <Pressable variant="ghost" onPress={onClose}>
              <Text variant="label" tone="muted">
                {t.common.cancel}
              </Text>
            </Pressable>
            <Pressable variant="primary" onPress={start}>
              <Text variant="label" tone="onAccent">
                {t.cook.startTimer}
              </Text>
            </Pressable>
          </View>
        </View>
      </ModalRoot>
    </Modal>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    justifyContent: "flex-start",
    paddingHorizontal: theme.space.lg,
    paddingTop: rt.insets.top + theme.space.xxxl,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 0,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.scrim,
  },
  card: {
    gap: theme.space.md,
    padding: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.card,
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: theme.space.sm,
  },
}));
