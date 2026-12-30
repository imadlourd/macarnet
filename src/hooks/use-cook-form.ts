// what: the Diary card's fields, whether they changed, and leaving on purpose without the "Discard?" question.
import { useRef, useState } from "react";

import { useLeaveGuard } from "@/hooks/use-discard-guard";
import type { CookForm } from "@/modules/diary";

const sameForm = (a: CookForm, b: CookForm) => JSON.stringify(a) === JSON.stringify(b);

export const useCookForm = (initial: () => CookForm) => {
  const [start] = useState(initial);
  const [form, setForm] = useState(start);
  // why: Save and Delete close the screen before it re-renders clean, so the guard reads this in its callback.
  const left = useRef(false);
  const dirty = !sameForm(form, start);

  useLeaveGuard(dirty, () => !left.current);

  const set = <K extends keyof CookForm>(key: K, value: CookForm[K]) =>
    setForm(current => ({ ...current, [key]: value }));

  const leave = (then: () => void) => {
    left.current = true;
    then();
  };

  return { form, set, leave };
};
