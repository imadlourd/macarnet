// what: a saved rating, read-only, drawn in the Settings style whatever style it was given in.
import { useValue } from "@legendapp/state/react";

import { type Rating, showAs } from "@/modules/diary";
import { settings$ } from "@/stores/settings-store";

import { ForkRating } from "./fork-rating";
import type { RatingSize } from "./plate-icon";
import { PlateRating } from "./plate-rating";

interface Props {
  rating: Rating;
  size: RatingSize;
}

export function ShownRating({ rating, size }: Props) {
  const shown = showAs(rating, useValue(settings$.ratingStyle));
  return shown.style === "fork" ? (
    <ForkRating up={shown.up} size={size} />
  ) : (
    <PlateRating value={shown.value} size={size} />
  );
}
