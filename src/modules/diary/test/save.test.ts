import { describe, expect, test } from "bun:test";

import { planCookSave } from "@/modules/diary";

const recipe = { id: "r1", title: "Chicken tagine", photo: "file:///photos/a.jpg", nextTimeNote: "Less salt" };

describe("planCookSave", () => {
  test("the entry copies the recipe's name and photo, with the card's date, rating and notes", () => {
    const plan = planCookSave(
      recipe,
      {
        date: "2026-12-22",
        rating: { style: "fork", up: true },
        notes: "  Doubled the garlic ",
        nextTimeNote: "Less salt",
      },
      "e1"
    );
    expect(plan.entry).toEqual({
      id: "e1",
      recipeId: "r1",
      title: "Chicken tagine",
      photo: "file:///photos/a.jpg",
      date: "2026-12-22",
      rating: { style: "fork", up: true },
      notes: "Doubled the garlic",
    });
  });

  test("an unchanged Next-time note is not saved again, even with spaces around it", () => {
    const form = { date: "2026-12-22", rating: null, notes: "", nextTimeNote: " Less salt  " };
    expect(planCookSave(recipe, form, "e1").nextTimeNote).toBeNull();
  });

  test("a changed Next-time note is saved, trimmed", () => {
    const form = { date: "2026-12-22", rating: null, notes: "", nextTimeNote: "Lemon at the end " };
    expect(planCookSave(recipe, form, "e1").nextTimeNote).toBe("Lemon at the end");
  });

  test("clearing the Next-time note is a change", () => {
    const form = { date: "2026-12-22", rating: null, notes: "", nextTimeNote: "  " };
    expect(planCookSave(recipe, form, "e1").nextTimeNote).toBe("");
  });
});
