// what: edits to the Draft's rows and title, and the narrow reads each Check row subscribes to.
import { resplit, splitText, type RowKind } from "@/modules/splitter";
import { checkUi$, draft$ } from "@/stores/import-store";
import { newId } from "@/utils/new-id";

const rowIndex = (id: string): number => (draft$.rows.peek() ?? []).findIndex(row => row.id === id);

// why: a shallow read follows rows being added, removed or reordered, not a row's text, so typing re-runs one row.
const rowsShallow = () => draft$.rows.get(true) ?? [];

const rowNode = (id: string) => {
  const at = rowsShallow().findIndex(row => row.id === id);
  return at < 0 ? undefined : draft$.rows[at];
};

export const readRowIdsKey = (): string =>
  rowsShallow()
    .map(row => row.id)
    .join("\n");

export const readRowText = (id: string): string => rowNode(id)?.text.get() ?? "";

export const readRowKind = (id: string): RowKind => rowNode(id)?.kind.get() ?? "unsure";

export const draftActions = {
  setTitle: (title: string) => {
    draft$.title.set(title);
  },

  // why: a label the person picked is pinned, so nothing re-guesses it.
  setKind: (id: string, kind: RowKind) => {
    const at = rowIndex(id);
    if (at >= 0) draft$.rows[at]?.assign({ kind, pinned: true });
  },

  setText: (id: string, text: string) => {
    const at = rowIndex(id);
    if (at >= 0) draft$.rows[at]?.text.set(text);
  },

  deleteRow: (id: string) => {
    const at = rowIndex(id);
    if (at >= 0) draft$.rows.splice(at, 1);
  },

  editRow: (id: string | null) => {
    checkUi$.editingRowId.set(id);
  },

  openMenu: (id: string | null) => {
    checkUi$.menuRowId.set(id);
  },

  // why: a row the person adds is theirs, so it starts pinned and open for typing.
  addRow: (): string => {
    const id = newId();
    if (draft$.peek() === null) return id;
    draft$.rows.push({ id, kind: "ingredient", text: "", pinned: true });
    checkUi$.editingRowId.set(id);
    return id;
  },

  // why: the Recipe editor re-sorts on every keystroke; resplit keeps row ids and the labels the person pinned.
  typeText: (text: string) => {
    const draft = draft$.peek();
    if (draft === null) return;
    draft$.title.set(splitText(text, draft.source).title);
    draft$.rows.set(resplit(draft.rows, text));
  },

  setPhoto: (uri: string | null) => {
    if (draft$.peek() !== null) draft$.imageUrl.set(uri);
  },
};
