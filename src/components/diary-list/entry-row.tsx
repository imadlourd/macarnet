// what: one Diary entry: a square photo (or letter tile), the dish's name, its rating and the notes.
import { useValue } from "@legendapp/state/react";
import { router } from "expo-router";
import { View } from "react-native";
import TurboImage from "react-native-turbo-image";
import { StyleSheet } from "react-native-unistyles";

import { ShownRating } from "@/components/rating";
import { LetterTile } from "@/components/recipe-card";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import type { Rating } from "@/modules/diary";
import { t } from "@/modules/lang";
import { settings$ } from "@/stores/settings-store";

// why: TurboImage's resize needs a plain number at render, so this mirrors theme.size.entryPhoto.
const PHOTO_SIDE = 56;

interface Props {
  id: string;
  recipeId: string;
  title: string;
  photo: string | null;
  rating: Rating | null;
  notes: string;
}

export function EntryRow({ id, recipeId, title, photo, rating, notes }: Props) {
  // why: a fork sits after the name and plates go under it, as in the mockup.
  const style = useValue(settings$.ratingStyle);

  return (
    <View style={styles.slot}>
      <Pressable
        variant="surface"
        style={styles.card}
        accessibilityLabel={t.diary.openEntry(title)}
        onPress={() => router.push(`/diary/${id}`)}
      >
        {photo === null ? (
          <LetterTile id={recipeId} title={title} size="entry" />
        ) : (
          // why: keyed by the photo so a recycled row never shows the previous entry's picture while loading.
          <TurboImage
            key={photo}
            source={{ uri: photo }}
            resize={PHOTO_SIDE}
            cachePolicy="dataCache"
            resizeMode="cover"
            style={styles.photo}
          />
        )}
        <View style={styles.body}>
          <View style={styles.nameLine}>
            <Text variant="label" style={styles.name} numberOfLines={2}>
              {title}
            </Text>
            {rating !== null && style === "fork" ? <ShownRating rating={rating} size="row" /> : null}
          </View>
          {rating !== null && style === "plates" ? <ShownRating rating={rating} size="row" /> : null}
          {notes === "" ? null : (
            <Text variant="caption" tone="muted" numberOfLines={3}>
              {notes}
            </Text>
          )}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  slot: {
    paddingBottom: theme.space.sm,
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    gap: theme.space.md,
    padding: theme.space.sm,
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  photo: {
    width: theme.size.entryPhoto,
    height: theme.size.entryPhoto,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.border,
  },
  body: {
    flex: 1,
    gap: theme.space.xs,
    paddingVertical: theme.space.xs,
  },
  nameLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
  },
  name: {
    flexShrink: 1,
    fontWeight: theme.text.title.fontWeight,
  },
}));
