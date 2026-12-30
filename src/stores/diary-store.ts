// what: the cooking diary, by entry id.
import { observable } from "@legendapp/state";

import { persist } from "@/lib/storage";
import type { CookEntry, CookSave } from "@/modules/diary";
import { recipesActions } from "@/stores/recipes-store";
import { filterEntries, isRecord } from "@/utils/is-record";

interface DiaryState {
  byId: Record<string, CookEntry>;
}

const initialState = (): DiaryState => ({ byId: {} });

export const diary$ = observable<DiaryState>(initialState());

const isEntry = (entry: unknown): entry is CookEntry => isRecord(entry);

export const migrateDiary = (stored: unknown): DiaryState => ({
  byId: filterEntries(isRecord(stored) ? stored.byId : null, isEntry),
});

persist(diary$, "diary", migrateDiary);

export const diaryActions = {
  addEntry: (entry: CookEntry) => {
    diary$.byId.assign({ [entry.id]: entry });
  },

  // why: the Diary card's Save; the recipe's Next-time note is written only when the card changed it.
  saveCook: ({ entry, nextTimeNote }: CookSave) => {
    diaryActions.addEntry(entry);
    if (nextTimeNote !== null) recipesActions.setNextTimeNote(entry.recipeId, nextTimeNote);
  },

  updateEntry: (entry: CookEntry) => {
    if (diary$.byId.peek()[entry.id] === undefined) return;
    diary$.byId.assign({ [entry.id]: entry });
  },

  deleteEntry: (id: string) => {
    diary$.byId[id]?.delete();
  },

  reset: () => {
    diary$.set(initialState());
  },
};
