// what: the Tags box from the recipe menu; tags are typed with commas between them.
import { useRef, useState } from "react";
import { Modal, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native-unistyles";

import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { t } from "@/modules/lang";
import { parseTags } from "@/modules/recipe";
import { recipesActions } from "@/stores/recipes-store";

interface Props {
  recipeId: string;
  tags: string[];
  onClose: () => void;
}

// why: a Modal is its own Android window, so gesture-handler touchables need a root inside it.
const ModalRoot = GestureHandlerRootView;

export function TagsEditor({ recipeId, tags, onClose }: Props) {
  // why: the box owns its text while typing; Save reads the last value, so keystrokes re-render nothing.
  const [initial] = useState(() => tags.join(", "));
  const text = useRef(initial);

  const save = () => {
    recipesActions.setTags(recipeId, parseTags(text.current));
    onClose();
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <ModalRoot style={styles.screen}>
        <Pressable variant="ghost" style={styles.scrim} onPress={onClose} accessibilityLabel={t.common.close} />
        <View style={styles.card}>
          <Text variant="title">{t.recipe.tagsTitle}</Text>
          <TextInput
            defaultValue={initial}
            onChangeText={value => {
              text.current = value;
            }}
            placeholder={t.recipe.tagsPlaceholder}
            autoFocus
            autoCapitalize="sentences"
            returnKeyType="done"
            onSubmitEditing={save}
          />
          <Text variant="caption" tone="muted">
            {t.recipe.tagsHint}
          </Text>
          <View style={styles.buttons}>
            <Pressable variant="ghost" onPress={onClose}>
              <Text variant="label" tone="muted">
                {t.common.cancel}
              </Text>
            </Pressable>
            <Pressable variant="ink" onPress={save}>
              <Text variant="label" tone="inverted">
                {t.common.save}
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
