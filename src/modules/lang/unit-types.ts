// what: unit and shop-section names every language file shares.
export type UnitId =
  | "g"
  | "kg"
  | "mg"
  | "ml"
  | "l"
  | "tsp"
  | "tbsp"
  | "cup"
  | "floz"
  | "oz"
  | "lb"
  | "pinch"
  | "clove"
  | "can"
  | "piece"
  | "slice"
  | "bunch"
  | "handful";

export type ShopSection = "produce" | "meat" | "dairy" | "bakery" | "spices" | "pantry" | "frozen" | "other";

export type UnitKind = "mass" | "volume" | "count" | "other";

export interface UnitInfo {
  kind: UnitKind;
  toBase: number | null;
  spellings: string[];
  short: string;
  plural: string;
}
