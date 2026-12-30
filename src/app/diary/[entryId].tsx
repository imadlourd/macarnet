// what: one Cook entry, to change its date, rating and notes, or delete it; the name opens the recipe if it is kept.
import { useValue } from "@legendapp/state/react";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { CardButton, CardField, CardFrame, DateField } from "@/components/diary-card";
import { RatingInput } from "@/components/rating";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useCookForm } from "@/hooks/use-cook-form";
import { useDeleteOnLeave } from "@/hooks/use-delete-on-leave";
import { readRecipeExists, useEntry } from "@/hooks/use-store-values";
import { localDay } from "@/modules/diary";
import { t } from "@/modules/lang";
import { diaryActions } from "@/stores/diary-store";
import { closeScreen } from "@/utils/close-screen";

const confirmDelete = (onConfirm: () => void) => {
  Alert.alert(t.diary.deleteEntryTitle, t.diary.deleteEntryBody, [
    { text: t.common.cancel, style: "cancel" },
    { text: t.common.delete, style: "destructive", onPress: onConfirm },
  ]);
};

export default function DiaryEntryScreen() {
  const { entryId } = useLocalSearchParams<{ entryId: string }>();
  const entry = useEntry(entryId);
  const recipeId = entry?.recipeId ?? "";
  const recipeKept = useValue(() => recipeId !== "" && readRecipeExists(recipeId));
  const [today] = useState(() => localDay(new Date()));
  // why: the entry has no Next-time note of its own; that note lives on the recipe.
  const { form, set, leave } = useCookForm(() => ({
    date: entry?.date ?? today,
    rating: entry?.rating ?? null,
    notes: entry?.notes ?? "",
    nextTimeNote: "",
  }));
  const deleteAndLeave = useDeleteOnLeave(closeScreen, diaryActions.deleteEntry);

  if (entry === undefined) {
    return (
      <CardFrame title={t.diary.entryTitle} onClose={closeScreen}>
        <Text>{t.diary.notFound}</Text>
      </CardFrame>
    );
  }

  const save = () => {
    diaryActions.updateEntry({ ...entry, date: form.date, rating: form.rating, notes: form.notes.trim() });
    leave(closeScreen);
  };

  return (
    <CardFrame title={t.diary.entryTitle} onClose={closeScreen}>
      {recipeKept ? (
        <Pressable
          variant="ghost"
          style={styles.link}
          accessibilityRole="link"
          accessibilityLabel={t.home.openRecipe(entry.title)}
          onPress={() => router.push(`/recipe/${entry.recipeId}`)}
        >
          <Text variant="title" style={styles.linkText}>
            {entry.title}
          </Text>
        </Pressable>
      ) : (
        <Text variant="title">{entry.title}</Text>
      )}
      <DateField value={form.date} today={today} onChange={day => set("date", day)} />
      <CardField label={t.diary.rating}>
        <RatingInput rating={form.rating} onChange={rating => set("rating", rating)} />
      </CardField>
      <TextInput
        label={t.diary.notes}
        placeholder={t.diary.notesPlaceholder}
        value={form.notes}
        onChangeText={text => set("notes", text)}
        multiline
      />
      <CardButton label={t.common.save} variant="save" onPress={save} />
      <CardButton
        label={t.diary.deleteEntry}
        variant="delete"
        onPress={() => confirmDelete(() => leave(() => deleteAndLeave(entry.id, entry.photo)))}
      />
    </CardFrame>
  );
}

const styles = StyleSheet.create({
  link: {
    alignItems: "flex-start",
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  linkText: {
    textDecorationLine: "underline",
  },
});
