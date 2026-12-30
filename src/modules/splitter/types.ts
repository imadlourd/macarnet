// what: the shapes the Splitter produces and the rest of the app consumes.
import type { UnitId } from "@/modules/lang";

export type Amount = { kind: "exact"; value: number } | { kind: "range"; min: number; max: number };

export interface ParsedIngredient {
  amount: Amount | null;
  unit: UnitId | null;
  name: string;
  note: string | null;
  raw: string;
}

export interface FoundTimer {
  label: string;
  seconds: number;
  text: string;
}

export type RowKind = "section" | "ingredient" | "step" | "unsure";

export interface DraftRow {
  id: string;
  kind: RowKind;
  text: string;
  pinned: boolean;
}

export type Source =
  | { kind: "web"; url: string; site: string }
  | { kind: "youtube"; url: string; from: "description" | "transcript" }
  | { kind: "text" }
  | { kind: "typed" };

export interface Draft {
  title: string;
  rows: DraftRow[];
  servings: number | null;
  prepMin: number | null;
  cookMin: number | null;
  totalMin: number | null;
  tags: string[];
  imageUrl: string | null;
  source: Source;
}
