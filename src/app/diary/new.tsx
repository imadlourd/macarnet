// what: the Diary card after cooking (or "Add to diary"): date, rating, notes and the recipe's Next-time note.
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { CardButton, CardField, CardFrame, DateField } from "@/components/diary-card";
import { RatingInput } from "@/components/rating";
import { Text } from "@/components/ui/text";
import { TextInput } from "@/components/ui/text-input";
import { useCookForm } from "@/hooks/use-cook-form";
import { useRecipe } from "@/hooks/use-store-values";
import { localDay, planCookSave } from "@/modules/diary";
import { t } from "@/modules/lang";
import { diaryActions } from "@/stores/diary-store";
import { closeScreen } from "@/utils/close-screen";
import { newId } from "@/utils/new-id";

export default function DiaryCardScreen() {
  const { recipeId } = useLocalSearchParams<{ recipeId: string }>();
  const recipe = useRecipe(recipeId);
  const [today] = useState(() => localDay(new Date()));
  const { form, set, leave } = useCookForm(() => ({
    date: today,
    rating: null,
    notes: "",
    nextTimeNote: recipe?.nextTimeNote ?? "",
  }));

  if (recipe === undefined) {
    return (
      <CardFrame title={t.diary.cardTitle} onClose={closeScreen}>
        <Text>{t.recipe.notFound}</Text>
      </CardFrame>
    );
  }

  const save = () => {
    diaryActions.saveCook(planCookSave(recipe, form, newId()));
    leave(closeScreen);
  };

  return (
    <CardFrame title={t.diary.cardTitle} onClose={closeScreen}>
      <Text variant="title">{recipe.title}</Text>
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
      <TextInput
        label={t.diary.nextTimeNote}
        placeholder={t.diary.nextTimePlaceholder}
        value={form.nextTimeNote}
        onChangeText={text => set("nextTimeNote", text)}
        multiline
      />
      <CardButton label={t.common.save} variant="save" onPress={save} />
    </CardFrame>
  );
}
