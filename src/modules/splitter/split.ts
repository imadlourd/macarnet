// what: turns whole pasted or typed text into a Draft: one labelled row per line or sentence, nothing dropped.
import { lang } from "@/modules/lang";

import { ingredientScore, parseIngredient } from "./ingredient";
import type { Draft, DraftRow, RowKind, Source } from "./types";

type Mode = "none" | "ingredients" | "steps";

const BULLET = /^(?:[•*▢◦·]\s*|[-–—]\s+|#{1,6}\s+)/;
const LIST_NUMBER = /^\d+[.)]\s+(?=\S)/;
const SENTENCE_END = /[.!?]["')\]]?$/;
const SENTENCE_GAP = /[.!?]+["')\]]?(?=\s+\S)/g;
const HASH_OR_HANDLE_LINE = /^(?:[#@][^\s#@]+\s*)+$/;
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

const MAX_TITLE = 100;
const MAX_HEADER_WORDS = 6;
const LONG_LINE_WORDS = 9;
const INGREDIENT_SCORE = 0.5;
const LOOSE_INGREDIENT_SCORE = 0.2;

const stripLead = (line: string): string => line.trim().replace(BULLET, "").replace(LIST_NUMBER, "").trim();

const wordCount = (text: string): number => text.split(/\s+/).length;

const normalizeHeader = (line: string): string =>
  stripLead(line)
    .replace(/[*_`]/g, "")
    .replace(/[\s:.\-–—]+$/, "")
    .toLowerCase();

const startsSection = (text: string, line: string, words: string[]): boolean =>
  words.some(word => {
    if (!text.startsWith(word)) return false;
    const rest = text.slice(word.length);
    if (/^\s*\(/.test(rest)) return true;
    return line.trim().endsWith(":") && rest.startsWith(" ");
  });

const headerMode = (line: string): Mode | null => {
  const text = normalizeHeader(line);
  if (lang.sectionWords.ingredients.includes(text)) return "ingredients";
  if (lang.sectionWords.steps.includes(text)) return "steps";
  if (wordCount(text) > MAX_HEADER_WORDS) return null;
  if (startsSection(text, line, lang.sectionWords.ingredients)) return "ingredients";
  if (startsSection(text, line, lang.sectionWords.steps)) return "steps";
  return null;
};

const isJunk = (line: string): boolean => {
  const text = line.trim();
  if (!HAS_LETTER_OR_DIGIT.test(text) || HASH_OR_HANDLE_LINE.test(text)) return true;
  const low = text.toLowerCase();
  return lang.junkWords.some(word => low.includes(word));
};

const isGenericHeader = (line: string): boolean => {
  const text = stripLead(line).replace(/[*_`]/g, "");
  if (!text || /^\d/.test(text) || wordCount(text) > MAX_HEADER_WORDS) return false;
  if (text.endsWith(":")) return true;
  return !SENTENCE_END.test(text) && /\p{L}{3}/u.test(text) && text === text.toUpperCase() && !/\d/.test(text);
};

const isSentenceLike = (text: string): boolean => SENTENCE_END.test(text) || wordCount(text) >= LONG_LINE_WORDS;

const isAbbreviation = (before: string): boolean => {
  const start = before.search(/\S+$/);
  const word = (start < 0 ? "" : before.slice(start)).toLowerCase().replace(/^[^\p{L}]+/u, "");
  return word.length === 1 || lang.abbreviations.includes(word);
};

const splitSentences = (line: string): string[] => {
  const out: string[] = [];
  let from = 0;
  SENTENCE_GAP.lastIndex = 0;
  for (let hit = SENTENCE_GAP.exec(line); hit; hit = SENTENCE_GAP.exec(line)) {
    const end = hit.index + hit[0].length;
    const next = /\S/.exec(line.slice(end));
    const nextChar = next ? line.charAt(end + next.index) : "";
    if (!/[\p{Lu}\p{N}"'(]/u.test(nextChar)) continue;
    if (isAbbreviation(line.slice(from, hit.index))) continue;
    out.push(line.slice(from, end).trim());
    from = end;
  }
  const last = line.slice(from).trim();
  if (last) out.push(last);
  return out;
};

const isTitle = (line: string): boolean => {
  const text = line.trim();
  return (
    text.length > 0 &&
    text.length <= MAX_TITLE &&
    !isJunk(text) &&
    headerMode(text) === null &&
    !text.endsWith(":") &&
    !SENTENCE_END.test(text) &&
    !LIST_NUMBER.test(text) &&
    ingredientScore(text) < INGREDIENT_SCORE
  );
};

interface Piece {
  kind: RowKind;
  text: string;
}

interface State {
  mode: Mode;
  seenStep: boolean;
  // why: a transcript arrives as one sentence, or one joined group of short ones, per line; splitting undoes that.
  wholeLines: boolean;
  pieces: Piece[];
}

const addSteps = (state: State, text: string) => {
  state.seenStep = true;
  const sentences = state.wholeLines ? [text] : splitSentences(text);
  for (const sentence of sentences) state.pieces.push({ kind: "step", text: sentence });
};

const addInMode = (state: State, text: string) => {
  const score = ingredientScore(text);
  if (state.mode === "steps") addSteps(state, text);
  else if (state.mode === "ingredients") {
    if (score >= LOOSE_INGREDIENT_SCORE || !isSentenceLike(text)) state.pieces.push({ kind: "ingredient", text });
    else addSteps(state, text);
  }
};

const addUnheaded = (state: State, raw: string, text: string) => {
  const numberedSentence = LIST_NUMBER.test(raw.trim()) && SENTENCE_END.test(text);
  if (ingredientScore(text) >= INGREDIENT_SCORE && !numberedSentence) {
    state.pieces.push({ kind: "ingredient", text });
  } else if (isSentenceLike(text) || LIST_NUMBER.test(raw.trim())) {
    addSteps(state, text);
  } else {
    state.pieces.push({ kind: state.seenStep ? "unsure" : "ingredient", text });
  }
};

const addLine = (state: State, raw: string) => {
  const text = stripLead(raw);
  const header = headerMode(raw);
  if (header === null && isJunk(raw)) {
    state.pieces.push({ kind: "unsure", text: raw.trim() });
  } else if (header !== null || isGenericHeader(raw)) {
    if (header !== null) state.mode = header;
    state.pieces.push({ kind: "section", text: raw.trim().replace(BULLET, "") });
  } else if (state.mode === "none") {
    addUnheaded(state, raw, text);
  } else {
    addInMode(state, text);
  }
};

const classify = (lines: string[], wholeLines: boolean): Piece[] => {
  const state: State = { mode: "none", seenStep: false, wholeLines, pieces: [] };
  for (const raw of lines) addLine(state, raw);
  return state.pieces;
};

const freshId = (used: Set<string>, counter: { n: number }): string => {
  let id = `r${counter.n++}`;
  while (used.has(id)) id = `r${counter.n++}`;
  used.add(id);
  return id;
};

export const rowIdMaker = (): (() => string) => {
  const used = new Set<string>();
  const counter = { n: 1 };
  return () => freshId(used, counter);
};

export const splitSteps = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map(stripLead)
    .filter(line => line !== "")
    .flatMap(splitSentences);

// why: a transcript's first line is speech, never a title, and its lines were already shaped by transcriptToText.
const isPrepared = (source: Source | null): boolean => source?.kind === "youtube" && source.from === "transcript";

const analyse = (text: string, source: Source | null = null): { title: string; pieces: Piece[] } => {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
  const prepared = isPrepared(source);
  const first = lines[0];
  const hasTitle = !prepared && first !== undefined && isTitle(first);
  return {
    title: hasTitle ? stripLead(first) : "",
    pieces: classify(hasTitle ? lines.slice(1) : lines, prepared),
  };
};

export const splitText = (text: string, source: Source): Draft => {
  const { title, pieces } = analyse(text, source);
  const used = new Set<string>();
  const counter = { n: 1 };
  const rows: DraftRow[] = pieces.map(piece => ({
    id: freshId(used, counter),
    kind: piece.kind,
    text: piece.text,
    pinned: false,
  }));
  return {
    title,
    rows,
    servings: null,
    prepMin: null,
    cookMin: null,
    totalMin: null,
    tags: [],
    imageUrl: null,
    source,
  };
};

const isMeasured = (piece: Piece): boolean => {
  if (piece.kind !== "ingredient") return false;
  const parsed = parseIngredient(piece.text);
  return parsed.amount !== null && parsed.unit !== null;
};

const hasHeader = (pieces: Piece[], mode: Mode): boolean =>
  pieces.some(piece => piece.kind === "section" && headerMode(piece.text) === mode);

export const looksLikeRecipe = (text: string): boolean => {
  const { pieces } = analyse(text);
  const measured = pieces.filter(isMeasured).length;
  return measured >= 2 || (hasHeader(pieces, "ingredients") && hasHeader(pieces, "steps"));
};

const findByText = (rows: DraftRow[], taken: Set<number>, text: string): number =>
  rows.findIndex((row, i) => !taken.has(i) && row.text === text);

const pinnedAt = (rows: DraftRow[], taken: Set<number>, i: number): DraftRow | null => {
  const old = rows[i];
  return old?.pinned && !taken.has(i) ? old : null;
};

const carryOver = (old: DraftRow | null, piece: Piece, id: string): DraftRow =>
  old?.pinned
    ? { id, kind: old.kind, text: piece.text, pinned: true }
    : { id, kind: piece.kind, text: piece.text, pinned: false };

const matchOld = (rows: DraftRow[], pieces: Piece[]): (DraftRow | null)[] => {
  const taken = new Set<number>();
  const byText = pieces.map(piece => {
    const at = findByText(rows, taken, piece.text);
    if (at >= 0) taken.add(at);
    return at >= 0 ? (rows[at] ?? null) : null;
  });
  return byText.map((old, i) => old ?? pinnedAt(rows, taken, i));
};

export const resplit = (rows: DraftRow[], text: string): DraftRow[] => {
  const { pieces } = analyse(text);
  const kept = matchOld(rows, pieces);
  const used = new Set<string>();
  for (const old of kept) if (old) used.add(old.id);
  const counter = { n: 1 };
  return pieces.map((piece, i) => {
    const old = kept[i] ?? null;
    return carryOver(old, piece, old ? old.id : freshId(used, counter));
  });
};
