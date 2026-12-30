import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import type { DraftRow, RowKind, Source } from "@/modules/splitter";
import { looksLikeRecipe, resplit, splitText } from "@/modules/splitter";

const fixture = (name: string) => readFileSync(`${import.meta.dir}/fixtures/${name}`, "utf8");
const youtube = fixture("youtube-description.txt");
const whatsapp = fixture("whatsapp-caption.txt");
const family = fixture("family-typed.txt");
const noRecipe = fixture("no-recipe.txt");

const text: Source = { kind: "text" };
const kinds = (rows: DraftRow[]): RowKind[] => rows.map(row => row.kind);
const count = (rows: DraftRow[], kind: RowKind) => rows.filter(row => row.kind === kind).length;

const pin = (row: DraftRow, kind: RowKind): DraftRow => Object.assign({}, row, { kind, pinned: true });

describe("splitText", () => {
  test("splits a YouTube description", () => {
    const draft = splitText(youtube, { kind: "youtube", url: "https://youtu.be/x", from: "description" });
    expect(draft.title).toBe("Easy Creamy Tomato Pasta (20 minutes)");
    expect(count(draft.rows, "ingredient")).toBe(8);
    expect(count(draft.rows, "step")).toBe(5);
    expect(count(draft.rows, "section")).toBe(2);
    const unsure = draft.rows.filter(row => row.kind === "unsure").map(row => row.text);
    expect(unsure).toEqual(["Subscribe for more recipes!", "#easyrecipes", "https://example.com/creamy-pasta"]);
    expect(draft.rows[0]?.text).toBe("INGREDIENTS:");
    expect(draft.rows.find(row => row.kind === "step")?.text).toBe(
      "Boil the spaghetti in salted water for 10 minutes, then drain."
    );
    expect(draft.servings).toBeNull();
    expect(draft.tags).toEqual([]);
    expect(draft.source.kind).toBe("youtube");
  });

  test("a transcript keeps its prepared lines whole and has no title line", () => {
    const transcript: Source = { kind: "youtube", url: "https://youtu.be/x", from: "transcript" };
    const draft = splitText("today we make carbonara\nPasta. Cream. Bacon.\nBoil the pasta. Now fry it.", transcript);
    expect(draft.title).toBe("");
    expect(draft.rows.map(row => row.text)).toEqual([
      "today we make carbonara",
      "Pasta. Cream. Bacon.",
      "Boil the pasta. Now fry it.",
    ]);
  });

  test("puts ingredients before steps when there are no headers", () => {
    const draft = splitText(whatsapp, text);
    expect(draft.title).toBe("Quick lemon chicken");
    expect(kinds(draft.rows)).toEqual([
      "ingredient",
      "ingredient",
      "ingredient",
      "ingredient",
      "ingredient",
      "step",
      "step",
      "step",
    ]);
  });

  test("takes the title from the first line and a colon line as a section", () => {
    const draft = splitText(family, { kind: "typed" });
    expect(draft.title).toBe("Grandma's Lentil Soup");
    const section = draft.rows.find(row => row.kind === "section");
    expect(section?.text).toBe("For the sauce:");
    expect(count(draft.rows, "ingredient")).toBe(5);
    expect(count(draft.rows, "step")).toBe(2);
  });

  test("splits a paragraph without numbers into one step per sentence", () => {
    const draft = splitText("Heat oil. Add onion and fry 5 min. Add tomatoes and simmer 20 min.", text);
    expect(draft.rows.map(row => row.text)).toEqual([
      "Heat oil.",
      "Add onion and fry 5 min.",
      "Add tomatoes and simmer 20 min.",
    ]);
    expect(kinds(draft.rows)).toEqual(["step", "step", "step"]);
  });

  test("does not split decimals or abbreviations", () => {
    const draft = splitText("Add 1.5 kg of flour, approx. 5 cups in total. Mix well.", text);
    expect(draft.rows.map(row => row.text)).toEqual(["Add 1.5 kg of flour, approx. 5 cups in total.", "Mix well."]);
  });

  test("keeps every line: nothing is dropped", () => {
    const draft = splitText("Title\n\n***\n🍝🍝\nfollow us on instagram\n@chef\n", text);
    expect(draft.rows.map(row => row.text)).toEqual(["***", "🍝🍝", "follow us on instagram", "@chef"]);
    expect(kinds(draft.rows)).toEqual(["unsure", "unsure", "unsure", "unsure"]);
  });

  test("gives unique ids", () => {
    const ids = splitText(youtube, text).rows.map(row => row.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("handles empty text", () => {
    const draft = splitText("  \n\n", text);
    expect(draft.rows).toEqual([]);
    expect(draft.title).toBe("");
  });

  test("splits 20 000 characters in under 200 ms", () => {
    const big = youtube.repeat(Math.ceil(20_000 / youtube.length));
    expect(big.length).toBeGreaterThanOrEqual(20_000);
    const start = performance.now();
    const draft = splitText(big, text);
    expect(performance.now() - start).toBeLessThan(200);
    expect(draft.rows.length).toBeGreaterThan(100);
  });
});

describe("looksLikeRecipe", () => {
  test("recognises recipes", () => {
    expect(looksLikeRecipe(youtube)).toBe(true);
    expect(looksLikeRecipe(whatsapp)).toBe(true);
  });
  test("rejects other text", () => {
    expect(looksLikeRecipe(noRecipe)).toBe(false);
    expect(looksLikeRecipe("hi")).toBe(false);
    expect(looksLikeRecipe("")).toBe(false);
  });
});

describe("resplit", () => {
  test("keeps a pinned row's kind and id when the text is retyped", () => {
    const first = splitText(whatsapp, text).rows;
    const salt = first.find(row => row.text === "Salt");
    expect(salt?.kind).toBe("ingredient");
    const pinnedRows = first.map(row => (row.text === "Salt" ? pin(row, "step") : row));
    const retyped = `${whatsapp}Enjoy!\n`;
    const next = resplit(pinnedRows, retyped);
    const again = next.find(row => row.text === "Salt");
    expect(again).toEqual({ id: salt?.id ?? "", kind: "step", text: "Salt", pinned: true });
    expect(next.at(-1)?.text).toBe("Enjoy!");
    expect(new Set(next.map(row => row.id)).size).toBe(next.length);
  });

  test("keeps a pinned row when its own text is edited", () => {
    const rows = splitText("Quick soup\n2 carrots\nSalt\n", text).rows;
    const pinned = rows.map(row => (row.text === "Salt" ? pin(row, "unsure") : row));
    const next = resplit(pinned, "Quick soup\n2 carrots\nSea salt\n");
    expect(next[1]).toMatchObject({ text: "Sea salt", kind: "unsure", pinned: true });
  });

  test("an unpinned row is re-labelled by the new text", () => {
    const rows = splitText("Soup\nSalt\n", text).rows;
    const next = resplit(rows, "Soup\nSalt.\nBoil it. Serve it.\n");
    expect(kinds(next)).toEqual(["step", "step", "step"]);
  });
});

describe("hardening", () => {
  test("a long run of hashtags splits fast and a hashtag line is still unsure", () => {
    const start = performance.now();
    const draft = splitText(`Soup\n${"#a".repeat(40)} b`, text);
    expect(performance.now() - start).toBeLessThan(50);
    expect(draft.rows).toHaveLength(1);
    const tags = splitText("Soup\n#vegan#easy #dinner @chef", text);
    expect(kinds(tags.rows)).toEqual(["unsure"]);
  });

  test("a lone bullet is kept as an unsure row", () => {
    const input = "Soup\n•\n2 carrots\n▢\n-\nBoil them.";
    const draft = splitText(input, text);
    expect(draft.rows.map(row => row.text)).toEqual(["•", "2 carrots", "▢", "-", "Boil them."]);
    expect(kinds(draft.rows)).toEqual(["unsure", "ingredient", "unsure", "unsure", "step"]);
    const lines = input.split("\n").filter(line => line.trim() !== "");
    expect(draft.rows.length + 1).toBe(lines.length);
  });

  test("a section word with a bracket and no colon is a section", () => {
    const first = splitText("Ingredients (serves 4)\n2 carrots\nMethod (about 30 min)\nBoil them.", text);
    expect(first.title).toBe("");
    expect(kinds(first.rows)).toEqual(["section", "ingredient", "section", "step"]);
    const mid = splitText("Soup\nIngredients (serves 4)\n2 carrots\nMethod (about 30 min)\nBoil them.", text);
    expect(mid.title).toBe("Soup");
    expect(kinds(mid.rows)).toEqual(["section", "ingredient", "section", "step"]);
  });

  test("a bare @ or # inside a line is not junk", () => {
    const draft = splitText("Soup\nFry 5 min @ high heat\n#10 can tomatoes", text);
    expect(draft.rows[0]?.kind).not.toBe("unsure");
    expect(draft.rows[1]).toMatchObject({ kind: "ingredient", text: "#10 can tomatoes" });
  });
});
