// what: deletes a recipe or a diary entry once its page has closed, so the page never shows "no longer here".
import { useEffect, useRef } from "react";

import { deletePhotoIfUnused } from "@/lib/photos";

// why: `remove` is a store action that never changes, so the cleanup runs once, on leaving.
export const useDeleteOnLeave = (leave: () => void, remove: (id: string) => void) => {
  const pending = useRef<{ id: string; photo: string | null } | null>(null);

  useEffect(
    () => () => {
      const doomed = pending.current;
      if (doomed === null) return;
      remove(doomed.id);
      if (doomed.photo !== null) deletePhotoIfUnused(doomed.photo);
    },
    [remove]
  );

  return (id: string, photo: string | null) => {
    pending.current = { id, photo };
    leave();
  };
};
