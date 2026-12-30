// what: the cooking diary's saved shapes.
export type Rating = { style: "fork"; up: boolean } | { style: "plates"; value: number };

export interface CookEntry {
  id: string;
  recipeId: string;
  title: string;
  photo: string | null;
  date: string;
  rating: Rating | null;
  notes: string;
}
