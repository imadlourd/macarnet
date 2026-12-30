// what: how a rating shows in the other style, and the plate rating's half steps.
import type { Rating } from "./types";

export type RatingStyle = Rating["style"];
export type PlateFill = "full" | "half" | "empty";

export const PLATE_COUNT = 5;
const STEP = 0.5;
const LIKED_FROM = 3;

// why: a stored entry keeps the rating it was given; only what shows follows the Settings style.
export const showAs = (rating: Rating, style: RatingStyle): Rating => {
  if (rating.style === style) return rating;
  if (rating.style === "fork") return { style: "plates", value: rating.up ? PLATE_COUNT : 1 };
  return { style: "fork", up: rating.value >= LIKED_FROM };
};

export const plateFills = (value: number): PlateFill[] =>
  Array.from({ length: PLATE_COUNT }, (_, i) => {
    if (value >= i + 1) return "full";
    return value >= i + STEP ? "half" : "empty";
  });

// why: the left half of a plate is its half step; tapping the whole plate already chosen halves it.
export const plateTap = (value: number, index: number, half: "left" | "right"): number => {
  if (half === "left") return index + STEP;
  return value === index + 1 ? index + STEP : index + 1;
};

export const plateStep = (value: number, direction: 1 | -1): number =>
  Math.min(PLATE_COUNT, Math.max(STEP, value + direction * STEP));
