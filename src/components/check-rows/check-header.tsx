// what: the top of the Check screen: where the Draft came from, the unsure count, its title, photo, servings and time.
import { useValue } from "@legendapp/state/react";
import { useState } from "react";
import { View } from "react-native";
import TurboImage from "react-native-turbo-image";
import { StyleSheet, UnistylesRuntime } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { t } from "@/modules/lang";
import type { Source } from "@/modules/splitter";
import { draftActions } from "@/stores/draft-rows";
import { draft$ } from "@/stores/import-store";

const sourceLine = (source: Source | undefined): string => {
  if (source === undefined) return "";
  if (source.kind === "web") return t.link.fromSite(source.site);
  if (source.kind === "youtube")
    return source.from === "description" ? t.link.fromYoutubeDescription : t.link.fromYoutubeTranscript;
  return source.kind === "typed" ? t.link.typedByYou : t.link.pastedText;
};

const readMeta = (): string => {
  const servings = draft$.servings.get() ?? null;
  const minutes = draft$.totalMin.get() ?? null;
  const parts: string[] = [];
  if (servings !== null) parts.push(t.recipe.servingsLabel(servings));
  if (minutes !== null) parts.push(t.home.minutes(minutes));
  return parts.join(t.common.separator);
};

export function CheckHeader() {
  const source = useValue(() => sourceLine(draft$.source.get()));
  // why: the title box is seeded once; feeding each stored keystroke back as its text would move the cursor.
  const [initialTitle] = useState(() => draft$.title.peek() ?? "");
  const imageUrl = useValue(() => draft$.imageUrl.get() ?? null);
  const meta = useValue(readMeta);
  const unsure = useValue(() => (draft$.rows.get() ?? []).filter(row => row.kind === "unsure").length);
  const photoWidth = UnistylesRuntime.screen.width;

  return (
    <View style={styles.header}>
      <Text variant="caption" tone="muted">
        {source}
      </Text>
      <Text variant="title">{t.check.title}</Text>
      <Text variant="caption" tone="muted">
        {t.check.hint}
        {unsure > 0 ? (
          <Text variant="caption" style={styles.unsure}>
            {` ${t.check.unsureCount(unsure)}.`}
          </Text>
        ) : null}
      </Text>
      <TextInput
        label={t.check.titleField}
        defaultValue={initialTitle}
        onChangeText={draftActions.setTitle}
        multiline
        submitBehavior="blurAndSubmit"
      />
      {imageUrl === null ? null : (
        <TurboImage
          source={{ uri: imageUrl }}
          resize={photoWidth}
          cachePolicy="dataCache"
          resizeMode="cover"
          style={styles.photo}
        />
      )}
      {meta === "" ? null : (
        <Text variant="label" tone="muted">
          {meta}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  header: {
    gap: theme.space.sm,
    paddingBottom: theme.space.md,
  },
  unsure: {
    color: theme.colors.noteInk,
    fontWeight: theme.text.label.fontWeight,
  },
  photo: {
    height: theme.size.photo,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.border,
  },
}));
