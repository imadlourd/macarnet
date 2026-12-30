// what: the plain coloured tile with the dish's first letter, shown where a recipe or diary entry has no photo.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/ui/text";
import { tileIndex } from "@/modules/recipe";

const TILE_COUNT = 5;

interface Props {
  id: string;
  title: string;
  size: "card" | "hero" | "entry";
}

export function LetterTile({ id, title, size }: Props) {
  const letter = title.trim().charAt(0).toLocaleUpperCase();

  return (
    <View style={styles.tile(tileIndex(id, TILE_COUNT), size)}>
      <Text variant={size === "entry" ? "title" : "display"} style={size === "entry" ? styles.small : styles.letter}>
        {letter}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  tile: (index: number, size: "card" | "hero" | "entry") => ({
    height: { card: theme.size.cardPhoto, hero: theme.size.hero, entry: theme.size.entryPhoto }[size],
    width: size === "entry" ? theme.size.entryPhoto : undefined,
    borderRadius: size === "entry" ? theme.radius.md : 0,
    borderCurve: theme.curve,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.tiles[index] ?? theme.colors.border,
  }),
  small: {
    color: theme.colors.textMuted,
  },
  letter: {
    fontSize: theme.size.letter,
    lineHeight: theme.size.letter + theme.space.sm,
    color: theme.colors.textMuted,
  },
}));
