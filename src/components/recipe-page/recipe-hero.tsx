// what: the photo at the top of the recipe page (or the letter tile), with Back and the menu floating over it.
import type { ReactNode } from "react";
import { View } from "react-native";
import TurboImage from "react-native-turbo-image";
import { StyleSheet, UnistylesRuntime } from "react-native-unistyles";

import { LetterTile } from "@/components/recipe-card";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { t } from "@/modules/lang";

interface Props {
  id: string;
  title: string;
  photo: string | null;
  onBack: () => void;
  menu: ReactNode;
}

export function RecipeHero({ id, title, photo, onBack, menu }: Props) {
  return (
    <View>
      {photo === null ? (
        <LetterTile id={id} title={title} size="hero" />
      ) : (
        <TurboImage
          source={{ uri: photo }}
          resize={UnistylesRuntime.screen.width}
          cachePolicy="dataCache"
          resizeMode="cover"
          style={styles.photo}
        />
      )}
      <View style={styles.bar}>
        <Pressable variant="ghost" style={styles.round} accessibilityLabel={t.common.back} onPress={onBack}>
          <Icon name="back" size="regular" tone="default" />
        </Pressable>
        {menu}
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  photo: {
    height: theme.size.hero,
    backgroundColor: theme.colors.border,
  },
  bar: {
    position: "absolute",
    top: rt.insets.top + theme.space.sm,
    left: theme.space.lg,
    right: theme.space.lg,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  round: {
    width: theme.size.roundButton,
    height: theme.size.roundButton,
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.overlay,
    boxShadow: theme.shadow.float,
  },
}));
