// what: what the Check screen shows before there is a Draft: the fetch in progress, or why there is no recipe.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { ImportWorking } from "@/components/check-rows/import-working";
import { PasteBox } from "@/components/check-rows/paste-box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { t } from "@/modules/lang";
import type { ImportFrom, ImportState } from "@/stores/import-store";
import { importActions } from "@/stores/import-store";

const messageOf = (state: ImportState, from: ImportFrom | null): string | null => {
  if (state === "social") return t.link.socialNoShare;
  if (state === "failed") return t.link.failed;
  if (state === "unavailable") return t.link.unavailable;
  if (state === "noRecipe") return from === "youtube" ? t.link.noWrittenRecipe : t.link.noRecipeFound;
  return null;
};

interface Props {
  state: ImportState;
  from: ImportFrom | null;
  webViewUrl: string | null;
  transcriptUrl: string | null;
}

export function ImportStatus({ state, from, webViewUrl, transcriptUrl }: Props) {
  if (state === "working") return <ImportWorking webViewUrl={webViewUrl} transcriptUrl={transcriptUrl} />;
  const message = messageOf(state, from);

  return (
    <View style={styles.message}>
      {message === null ? null : <Text variant="title">{message}</Text>}
      {state === "failed" ? (
        <Pressable variant="surface" onPress={() => void importActions.retry()}>
          <Text variant="label">{t.link.tryAgain}</Text>
        </Pressable>
      ) : null}
      <PasteBox />
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  message: {
    gap: theme.space.lg,
    paddingTop: theme.space.lg,
  },
}));
