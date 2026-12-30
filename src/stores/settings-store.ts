// what: Legend State mutates its initial object, so reset needs a fresh object.
import { observable } from "@legendapp/state";

import { persist } from "@/lib/storage";
import { isRecord } from "@/utils/is-record";

export interface SettingsState {
  ratingStyle: "fork" | "plates";
  lightCook: boolean;
  wave: boolean;
  units: "metric" | "us";
}

const initialState = (): SettingsState => ({ ratingStyle: "fork", lightCook: false, wave: false, units: "metric" });

export const settings$ = observable<SettingsState>(initialState());

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.find(option => option === value) ?? fallback;

// why: an older version's object lacks newer fields and a damaged one may hold anything, so each field is checked.
export const migrateSettings = (stored: unknown): SettingsState => {
  const defaults = initialState();
  if (!isRecord(stored)) return defaults;
  return {
    ratingStyle: pick(stored.ratingStyle, ["fork", "plates"], defaults.ratingStyle),
    lightCook: typeof stored.lightCook === "boolean" ? stored.lightCook : defaults.lightCook,
    wave: typeof stored.wave === "boolean" ? stored.wave : defaults.wave,
    units: pick(stored.units, ["metric", "us"], defaults.units),
  };
};

persist(settings$, "settings", migrateSettings);

export const settingsActions = {
  setRatingStyle: (style: SettingsState["ratingStyle"]) => {
    settings$.ratingStyle.set(style);
  },

  setUnits: (units: SettingsState["units"]) => {
    settings$.units.set(units);
  },

  setLightCook: (on: boolean) => {
    settings$.lightCook.set(on);
  },

  setWave: (on: boolean) => {
    settings$.wave.set(on);
  },

  reset: () => {
    settings$.set(initialState());
  },
};
