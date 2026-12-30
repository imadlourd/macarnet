import { beforeEach, describe, expect, test } from "bun:test";

import { migrateSettings, settings$, settingsActions } from "@/stores/settings-store";

beforeEach(() => {
  settingsActions.reset();
});

describe("settings", () => {
  test("start with the spec's defaults", () => {
    expect(settings$.get()).toEqual({ ratingStyle: "fork", lightCook: false, wave: false, units: "metric" });
  });

  test("each setter changes only its own field, and reset restores the defaults", () => {
    settingsActions.setRatingStyle("plates");
    settingsActions.setUnits("us");
    settingsActions.setLightCook(true);
    settingsActions.setWave(true);
    expect(settings$.get()).toEqual({ ratingStyle: "plates", lightCook: true, wave: true, units: "us" });

    settingsActions.reset();
    expect(settings$.get()).toEqual({ ratingStyle: "fork", lightCook: false, wave: false, units: "metric" });
  });
});

describe("migrateSettings", () => {
  test("a stored object missing wave gets wave: false", () => {
    expect(migrateSettings({ ratingStyle: "plates", lightCook: true, units: "us" })).toEqual({
      ratingStyle: "plates",
      lightCook: true,
      wave: false,
      units: "us",
    });
  });
});
