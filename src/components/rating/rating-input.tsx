// what: the Diary card's rating, in the Settings style; an old rating in the other style shows converted.
import { useValue } from "@legendapp/state/react";

import { type Rating, showAs } from "@/modules/diary";
import { settings$ } from "@/stores/settings-store";

import { ForkRating } from "./fork-rating";
import { PlateRating } from "./plate-rating";

interface Props {
  rating: Rating | null;
  onChange: (rating: Rating) => void;
}

export function RatingInput({ rating, onChange }: Props) {
  const style = useValue(settings$.ratingStyle);
  const shown = rating === null ? null : showAs(rating, style);

  if (style === "fork") {
    return (
      <ForkRating
        up={shown?.style === "fork" ? shown.up : null}
        size="input"
        onChange={up => onChange({ style: "fork", up })}
      />
    );
  }
  return (
    <PlateRating
      value={shown?.style === "plates" ? shown.value : 0}
      size="input"
      onChange={value => onChange({ style: "plates", value })}
    />
  );
}
