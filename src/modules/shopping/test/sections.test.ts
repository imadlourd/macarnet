import { describe, expect, test } from "bun:test";

import { guessSection } from "@/modules/shopping/sections";

describe("guessSection", () => {
  test("finds a section from a word in the name", () => {
    expect(guessSection("chicken thighs", {})).toBe("meat");
    expect(guessSection("green olives", {})).toBe("pantry");
    expect(guessSection("coriander", {})).toBe("spices");
    expect(guessSection("2 onions", {})).toBe("produce");
  });

  test("an unknown name is other", () => {
    expect(guessSection("dragon snacks", {})).toBe("other");
  });

  test("matches whole words, so rice is not ice and nutmeg is not nut", () => {
    expect(guessSection("rice", {})).toBe("pantry");
    expect(guessSection("nutmeg", {})).toBe("spices");
    expect(guessSection("licorice", {})).toBe("other");
  });

  test("the longest match wins", () => {
    expect(guessSection("coconut milk", {})).toBe("pantry");
    expect(guessSection("milk", {})).toBe("dairy");
    expect(guessSection("ice cream", {})).toBe("frozen");
    expect(guessSection("tomato paste", {})).toBe("pantry");
  });

  test("a learned word wins over the built-in list", () => {
    expect(guessSection("chicken thighs", { "chicken thigh": "frozen" })).toBe("frozen");
    expect(guessSection("Chicken Thighs", { "chicken thighs": "frozen" })).toBe("frozen");
    expect(guessSection("butter", { butter: "pantry" })).toBe("pantry");
  });
});
