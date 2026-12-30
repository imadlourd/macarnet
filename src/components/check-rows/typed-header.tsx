// what: the top of the Recipe editor: one box to type the whole recipe, and the photo; the sorted rows follow below.
import { useValue } from "@legendapp/state/react";
import { Alert, View } from "react-native";
import TurboImage from "react-native-turbo-image";
import { StyleSheet, UnistylesRuntime } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { pickPhoto } from "@/lib/pick-photo";
import { t } from "@/modules/lang";
import { draftActions } from "@/stores/draft-rows";
import { draft$ } from "@/stores/import-store";

const choose = (from: "gallery" | "camera") => {
  pickPhoto(from)
    .then(result => {
      if (result.kind === "picked") draftActions.setPhoto(result.uri);
      else if (result.kind === "denied") Alert.alert(t.editor.cameraDenied);
    })
    .catch(() => undefined);
};

export function TypedHeader() {
  const photo = useValue(() => draft$.imageUrl.get() ?? null);
  const hasRows = useValue(() => (draft$.rows.get(true) ?? []).length > 0);

  return (
    <View style={styles.header}>
      <Text variant="title">{t.editor.title}</Text>
      <TextInput
        placeholder={t.editor.placeholder}
        onChangeText={draftActions.typeText}
        multiline
        autoFocus
        textAlignVertical="top"
        style={styles.box}
      />
      {photo === null ? null : (
        <TurboImage
          source={{ uri: photo }}
          resize={UnistylesRuntime.screen.width}
          cachePolicy="dataCache"
          resizeMode="cover"
          style={styles.photo}
        />
      )}
      <View style={styles.photoButtons}>
        <Pressable variant="surface" style={styles.photoButton} onPress={() => choose("gallery")}>
          <Icon name="photo" size="small" tone="default" />
          <Text variant="caption">{photo === null ? t.editor.fromGallery : t.editor.changePhoto}</Text>
        </Pressable>
        <Pressable variant="surface" style={styles.photoButton} onPress={() => choose("camera")}>
          <Icon name="camera" size="small" tone="default" />
          <Text variant="caption">{t.editor.fromCamera}</Text>
        </Pressable>
        {photo === null ? null : (
          <Pressable
            variant="ghost"
            style={styles.photoButton}
            accessibilityLabel={t.editor.removePhoto}
            onPress={() => draftActions.setPhoto(null)}
          >
            <Icon name="delete" size="small" tone="muted" />
          </Pressable>
        )}
      </View>
      {hasRows ? (
        <Text variant="label" tone="muted">
          {t.editor.rowsTitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  header: {
    gap: theme.space.md,
    paddingBottom: theme.space.sm,
  },
  box: {
    minHeight: theme.size.photo,
  },
  photo: {
    height: theme.size.photo,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.border,
  },
  photoButtons: {
    flexDirection: "row",
    gap: theme.space.sm,
  },
  photoButton: {
    flexDirection: "row",
    gap: theme.space.xs,
    paddingVertical: theme.space.sm,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
}));
