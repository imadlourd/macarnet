import { describe, expect, test } from "bun:test";

import { transcriptToText } from "@/modules/readers";

describe("transcriptToText", () => {
  test("joins segments and puts one sentence on each line", () => {
    const text = transcriptToText([
      { text: "Hi guys, today we make carbonara." },
      { text: "First boil the" },
      { text: "pasta in salted water! Is it ready? Yes." },
    ]);

    expect(text).toBe("Hi guys, today we make carbonara.\nFirst boil the pasta in salted water! Is it ready?");
  });

  test("drops caption tags and spoken fillers, and collapses whitespace", () => {
    const text = transcriptToText([
      { text: "[Music]" },
      { text: "  Add  the\n eggs (laughs) um, then [Applause] stir." },
      { text: "♪ (MUSIC) ♪" },
      { text: "Grate the cheese (about 50 grams)." },
    ]);

    expect(text).toBe("Add the eggs, then stir.\nGrate the cheese (about 50 grams).");
  });

  test("a long pause between unpunctuated segments ends a line", () => {
    const text = transcriptToText([
      { text: "cut the guanciale into strips", start: 0 },
      { text: "fry it slowly", start: 3 },
      { text: "now crack the eggs into a bowl", start: 20 },
    ]);

    expect(text).toBe("cut the guanciale into strips fry it slowly\nnow crack the eggs into a bowl");
  });

  test("a very short sentence joins the next line, and a short last one joins the line before", () => {
    expect(transcriptToText([{ text: "Add the pasta. Now. Stir well." }])).toBe("Add the pasta.\nNow. Stir well.");
    expect(transcriptToText([{ text: "Pasta. Cream. Bacon. Then we start cooking." }])).toBe(
      "Pasta. Cream. Bacon.\nThen we start cooking."
    );
    expect(transcriptToText([{ text: "Fry the guanciale until golden. Lovely." }])).toBe(
      "Fry the guanciale until golden. Lovely."
    );
  });

  test("a sentence of nothing but interjections is dropped", () => {
    expect(transcriptToText([{ text: "Okay. So, alright. Whisk the eggs with the cheese. Right? Yeah!" }])).toBe(
      "Whisk the eggs with the cheese."
    );
  });

  test("nothing to read gives empty text", () => {
    expect(transcriptToText([])).toBe("");
    expect(transcriptToText([{ text: "[Music]" }, { text: "  " }])).toBe("");
  });
});
