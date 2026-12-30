// what: turns a page's schema.org Recipe JSON-LD into a Draft, mapping fields straight to row kinds.
import type { Draft, DraftRow, RowKind } from "@/modules/splitter";
import { rowIdMaker, splitSteps } from "@/modules/splitter";

import { parseIsoDuration } from "./duration";
import { cleanFieldText, jsonLdBlocks, metaContent } from "./html";

type Json = unknown;
type Obj = Record<string, Json>;

const isObj = (value: Json): value is Obj => typeof value === "object" && value !== null && !Array.isArray(value);

const TRAILING_COMMA = /,(\s*[}\]])/g;
const RAW_ESCAPES: Record<string, string> = { "\n": "\\n", "\t": "\\t", "\r": "\\r" };

interface Scan {
  out: string;
  inString: boolean;
  escaped: boolean;
}

const scanChar = (scan: Scan, ch: string) => {
  const raw = RAW_ESCAPES[ch];
  scan.out += scan.inString && !scan.escaped && raw !== undefined ? raw : ch;
  if (scan.escaped) scan.escaped = false;
  else if (scan.inString && ch === "\\") scan.escaped = true;
  else if (ch === '"') scan.inString = !scan.inString;
};

const escapeInStrings = (text: string): string => {
  const scan: Scan = { out: "", inString: false, escaped: false };
  for (const ch of text) scanChar(scan, ch);
  return scan.out;
};

const WRAPPER_START = /^\s*(?:\/\/\s*)?(?:<!\[CDATA\[|<!--)/;
const WRAPPER_END = /(?:\/\/\s*)?(?:\]\]>|-->)\s*$/;

const unwrap = (text: string): string => text.replace(WRAPPER_START, "").replace(WRAPPER_END, "").trim();

const tryParse = (text: string): unknown => {
  try {
    return JSON.parse(unwrap(text));
  } catch {
    return undefined;
  }
};

const parseTolerant = (text: string): unknown => {
  const first = tryParse(text);
  if (first !== undefined) return first;
  return tryParse(escapeInStrings(text.replace(TRAILING_COMMA, "$1")));
};

const isRecipe = (node: Obj): boolean => {
  const type = node["@type"];
  const types = Array.isArray(type) ? type : [type];
  return types.some(t => typeof t === "string" && t.toLowerCase().replace(/^.*[/#:]/, "") === "recipe");
};

const firstRecipe = (nodes: Json[], depth: number): Obj | null => {
  for (const node of nodes) {
    const found = findRecipe(node, depth + 1);
    if (found) return found;
  }
  return null;
};

const findRecipe = (node: Json, depth = 0): Obj | null => {
  if (depth > 4) return null;
  if (Array.isArray(node)) return firstRecipe(node, depth);
  if (!isObj(node)) return null;
  if (isRecipe(node)) return node;
  return firstRecipe([node["@graph"], node.mainEntity, node.mainEntityOfPage], depth);
};

const str = (value: Json): string => (typeof value === "string" ? cleanFieldText(value) : "");

const list = (value: Json): Json[] => {
  if (Array.isArray(value)) return value;
  return value === undefined ? [] : [value];
};

const firstText = (...values: Json[]): string => values.map(str).find(text => text !== "") ?? "";

const sizeOf = (node: Json): number => {
  if (!isObj(node)) return 0;
  return (Number(node.width) || 0) * (Number(node.height) || 0);
};

const imageUrlOf = (node: Json): string => (isObj(node) ? firstText(node.url, node.contentUrl) : str(node));

const pickImage = (value: Json): string | null => {
  const items = list(value).filter(item => imageUrlOf(item) !== "");
  let best = items[items.length - 1];
  let bestSize = best === undefined ? 0 : sizeOf(best);
  for (const item of items) {
    if (sizeOf(item) > bestSize) {
      best = item;
      bestSize = sizeOf(item);
    }
  }
  return best === undefined ? null : imageUrlOf(best);
};

const servingsOf = (value: Json): number | null => {
  for (const item of list(value)) {
    const hit = /\d+/.exec(typeof item === "number" ? String(item) : str(item));
    if (hit) return Number(hit[0]);
  }
  return null;
};

const minutesOf = (value: Json): number | null => (typeof value === "string" ? parseIsoDuration(value) : null);

const tagsOf = (value: Json): string[] => {
  const tags: string[] = [];
  for (const item of list(value)) {
    for (const part of str(item).split(",")) {
      const tag = part.trim();
      if (tag && !tags.includes(tag)) tags.push(tag);
    }
  }
  return tags;
};

interface Piece {
  kind: RowKind;
  text: string;
}

const sectionPieces = (value: Obj, out: Piece[], depth: number) => {
  const name = str(value.name);
  if (name) out.push({ kind: "section", text: name });
  instructionPieces(value.itemListElement, out, depth + 1);
};

const isSection = (value: Obj): boolean =>
  str(value["@type"]) === "HowToSection" || value.itemListElement !== undefined;

const objectPieces = (value: Obj, out: Piece[], depth: number) => {
  if (isSection(value)) {
    sectionPieces(value, out, depth);
    return;
  }
  const text = firstText(value.text, value.name);
  if (text) out.push({ kind: "step", text });
};

const stringSteps = (text: string, whole: boolean): string[] =>
  whole ? splitSteps(text) : text.split("\n").filter(line => line !== "");

const instructionPieces = (value: Json, out: Piece[], depth = 0): void => {
  if (depth > 4) return;
  if (typeof value === "string") {
    for (const text of stringSteps(str(value), depth === 0)) out.push({ kind: "step", text });
  } else if (Array.isArray(value)) {
    for (const item of value) instructionPieces(item, out, depth + 1);
  } else if (isObj(value)) {
    objectPieces(value, out, depth);
  }
};

const hostOf = (url: string): string => {
  const hit = /^[a-z][a-z0-9+.-]*:\/\/(?:[^/@?#]*@)?([^/:?#]+)/i.exec(url);
  return (hit?.[1] ?? "").toLowerCase().replace(/^www\./, "");
};

const sumMinutes = (a: number | null, b: number | null): number | null =>
  a === null && b === null ? null : (a ?? 0) + (b ?? 0);

const absoluteUrl = (link: string | null, pageUrl: string): string | null => {
  if (link === null) return null;
  if (link.startsWith("//")) return `https:${link}`;
  if (!link.startsWith("/")) return link;
  const origin = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]+/i.exec(pageUrl);
  return `${origin?.[0] ?? ""}${link}`;
};

export const siteName = (html: string, url: string): string => {
  const named = metaContent(html, "og:site_name");
  if (named) return named;
  return hostOf(url);
};

const buildDraft = (recipe: Obj, html: string, url: string): Draft => {
  const next = rowIdMaker();
  const pieces: Piece[] = [];
  for (const line of list(recipe.recipeIngredient)) {
    const text = str(line);
    if (text) pieces.push({ kind: "ingredient", text });
  }
  instructionPieces(recipe.recipeInstructions, pieces);
  const rows: DraftRow[] = pieces.map(piece => ({ id: next(), kind: piece.kind, text: piece.text, pinned: false }));
  const prepMin = minutesOf(recipe.prepTime);
  const cookMin = minutesOf(recipe.cookTime);
  const totalMin = minutesOf(recipe.totalTime) ?? sumMinutes(prepMin, cookMin);
  return {
    title: str(recipe.name),
    rows,
    servings: servingsOf(recipe.recipeYield),
    prepMin,
    cookMin,
    totalMin,
    tags: tagsOf(recipe.recipeCategory),
    imageUrl: absoluteUrl(pickImage(recipe.image), url),
    source: { kind: "web", url, site: siteName(html, url) },
  };
};

export const readRecipePage = (html: string, url: string): Draft | null => {
  try {
    for (const block of jsonLdBlocks(html)) {
      const recipe = findRecipe(parseTolerant(block));
      if (recipe) return buildDraft(recipe, html, url);
    }
  } catch {
    return null;
  }
  return null;
};
