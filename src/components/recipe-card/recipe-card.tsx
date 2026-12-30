// what: one Home grid card: photo or letter tile, the name (up to three lines), its time and, once cooked, its rating.
import { useValue } from "@legendapp/state/react";
import { router } from "expo-router";
import { View } from "react-native";
import TurboImage from "react-native-turbo-image";
import { StyleSheet, UnistylesRuntime } from "react-native-unistyles";

import { ForkIcon, PlateIcon } from "@/components/rating";
import { LetterTile } from "@/components/recipe-card/letter-tile";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { readRatingKey } from "@/hooks/use-store-values";
import { t } from "@/modules/lang";

interface Props {
  id: string;
  title: string;
  photo: string | null;
  totalMin: number | null;
}

const COLUMNS = 2;

export function RecipeCard({ id, title, photo, totalMin }: Props) {
  const rating = useValue(() => readRatingKey(id));
  const photoWidth = Math.round(UnistylesRuntime.screen.width / COLUMNS);

  return (
    <Pressable
      variant="surface"
      style={styles.card}
      accessibilityLabel={t.home.openRecipe(title)}
      onPress={() => router.push(`/recipe/${id}`)}
    >
      {photo === null ? (
        <LetterTile id={id} title={title} size="card" />
      ) : (
        // why: keyed by the photo so a recycled card never shows the previous recipe's picture while loading.
        <TurboImage
          key={photo}
          source={{ uri: photo }}
          resize={photoWidth}
          cachePolicy="dataCache"
          resizeMode="cover"
          style={styles.photo}
        />
      )}
      <View style={styles.body}>
        <Text variant="label" style={styles.name} numberOfLines={3}>
          {title}
        </Text>
        <View style={styles.meta}>
          {totalMin === null ? null : (
            <Text variant="caption" tone="muted">
              {t.home.minutes(totalMin)}
            </Text>
          )}
          {totalMin !== null && rating !== "" ? (
            <Text variant="caption" tone="muted">
              {t.common.separator}
            </Text>
          ) : null}
          {rating === "liked" || rating === "disliked" ? <ForkIcon up={rating === "liked"} size="row" /> : null}
          {rating !== "" && rating !== "liked" && rating !== "disliked" ? (
            <>
              <PlateIcon fill="full" size="row" />
              <Text variant="caption" tone="muted">
                {rating}
              </Text>
            </>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create(theme => ({
  card: {
    flex: 1,
    alignItems: "stretch",
    justifyContent: "flex-start",
    paddingVertical: 0,
    paddingHorizontal: 0,
    overflow: "hidden",
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
  },
  photo: {
    height: theme.size.cardPhoto,
    backgroundColor: theme.colors.border,
  },
  body: {
    gap: theme.space.xs,
    paddingHorizontal: theme.space.sm,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.md,
  },
  name: {
    fontWeight: theme.text.title.fontWeight,
  },
  // why: a card without a time keeps the same height as its neighbour in the row.
  meta: {
    minHeight: theme.text.caption.lineHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.xs,
  },
}));
